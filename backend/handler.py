"""HTTP request handler serving static assets and local API endpoints."""
from __future__ import annotations

import json
import re
import sqlite3
from http.server import SimpleHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from backend.config import MAX_BODY_BYTES, ROOT
from backend.db import authenticate_user, delete_session, get_user_by_token, register_warga_user
from backend.firestore_store import is_firestore_enabled, read_uploaded_photo, store_uploaded_photo
from backend.state_store import get_shared_state, save_shared_state


class Handler(SimpleHTTPRequestHandler):
    """Serve static frontend assets and handle ALIRVANCE REST API requests."""

    server_version = "ALIRVANCE/1.0"
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        path = urlparse(getattr(self, "path", "")).path.lower()
        if not path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache, must-revalidate")
        super().end_headers()

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))

    def translate_path(self, path: str) -> str:
        # Block static serving of internal database and backend source directories.
        relative = urlparse(path).path.lstrip("/")
        if relative in {"data", "backend"} or relative.startswith(("data/", "backend/")):
            return str(ROOT / "__blocked_internal_path__")
        return super().translate_path(path)

    def _json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _image(self, content_type: str, body: bytes) -> None:
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "private, max-age=3600")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise ValueError("Content-Length tidak valid.") from exc
        if size < 0 or size > MAX_BODY_BYTES:
            raise ValueError("Ukuran permintaan melebihi batas 10 MB.")
        raw = self.rfile.read(size)
        try:
            value = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise ValueError("Isi permintaan harus berupa JSON yang valid.") from exc
        if not isinstance(value, dict):
            raise ValueError("Isi permintaan harus berupa objek JSON.")
        return value

    def _bearer_token(self) -> str | None:
        header = self.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None
        return header[7:]

    def _require_user(self) -> dict | None:
        token = self._bearer_token()
        user = get_user_by_token(token) if token else None
        if not user:
            self._json(401, {"error": "Sesi tidak valid atau sudah berakhir."})
            return None
        return user

    def _handle_get_uploads(self) -> None:
        if not self._require_user():
            return
        if not is_firestore_enabled():
            self._json(503, {"error": "Firebase Firestore belum dikonfigurasi."})
            return
        object_name = parse_qs(urlparse(self.path).query).get("path", [""])[0]
        parts = object_name.split("/")
        if len(parts) != 2 or parts[0] != "firestore-media" or not re.fullmatch(r"[a-f0-9]{32}", parts[1]):
            self._json(400, {"error": "Lokasi foto tidak valid."})
            return
        try:
            record = read_uploaded_photo(parts[1])
            if record is None:
                self._json(404, {"error": "Foto tidak ditemukan."})
                return
            self._image(record.get("contentType", "application/octet-stream"), record.get("content", b""))
        except Exception as exc:
            print(f"Gagal membaca foto Firestore: {exc}")
            self._json(503, {"error": "Foto tidak dapat dimuat dari Firestore."})

    def _handle_get_state(self) -> None:
        user = self._require_user()
        if not user:
            return
        try:
            snapshot = get_shared_state()
        except Exception as exc:
            print(f"Gagal membaca state: {exc}")
            self._json(503, {"error": "Database tidak dapat membaca data. Periksa koneksi Firebase dan kredensial server."})
            return
        self._json(200, {
            "state": snapshot.get("state") if snapshot else None,
            "revision": snapshot.get("revision", 0) if snapshot else 0,
            "updatedAt": snapshot.get("updatedAt") if snapshot else None,
            "user": user,
        })

    def _handle_post_upload(self, payload: dict) -> None:
        user = self._require_user()
        if not user:
            return
        try:
            object_name = store_uploaded_photo(payload.get("dataUrl"), user)
        except ValueError as exc:
            self._json(400, {"error": str(exc)})
            return
        except Exception as exc:
            print(f"Gagal menyimpan foto Firestore: {exc}")
            self._json(503, {"error": str(exc) if isinstance(exc, RuntimeError) else "Foto gagal disimpan ke Firestore."})
            return
        self._json(201, {"path": object_name})

    def _handle_post_register(self, payload: dict) -> None:
        name = str(payload.get("name", "")).strip()
        email = str(payload.get("email", "")).strip().lower()
        password = str(payload.get("password", ""))
        if len(name) < 2 or len(name) > 80:
            self._json(400, {"error": "Nama harus berisi 2–80 karakter."})
            return
        if len(email) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            self._json(400, {"error": "Format email tidak valid."})
            return
        if len(password) < 8 or len(password) > 128:
            self._json(400, {"error": "Kata sandi harus berisi 8–128 karakter."})
            return
        try:
            register_warga_user(name, email, password)
        except sqlite3.IntegrityError:
            self._json(409, {"error": "Email tersebut sudah terdaftar."})
            return
        self._json(201, {"ok": True, "message": "Akun warga berhasil dibuat. Silakan masuk."})

    def _handle_post_login(self, payload: dict) -> None:
        email = str(payload.get("email", "")).strip().lower()
        password = str(payload.get("password", ""))
        auth = authenticate_user(email, password)
        if not auth:
            self._json(401, {"error": "Email atau kata sandi tidak sesuai."})
            return
        self._json(200, auth)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/health":
            firestore_ready = is_firestore_enabled()
            self._json(200, {
                "ok": True,
                "database": "firestore" if firestore_ready else "sqlite",
                "photoStorage": "firestore-media" if firestore_ready else "not-configured",
            })
            return
        if path == "/api/uploads":
            self._handle_get_uploads()
            return
        if path == "/api/state":
            self._handle_get_state()
            return
        super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        if path == "/api/logout":
            token = self._bearer_token()
            if token:
                delete_session(token)
            self._json(200, {"ok": True})
            return
        try:
            payload = self._body()
        except ValueError as exc:
            self._json(400, {"error": str(exc)})
            return

        if path == "/api/uploads":
            self._handle_post_upload(payload)
            return
        if path == "/api/register":
            self._handle_post_register(payload)
            return
        if path == "/api/login":
            self._handle_post_login(payload)
            return
        self._json(404, {"error": "Endpoint tidak ditemukan."})

    def do_PUT(self):
        if urlparse(self.path).path != "/api/state":
            self._json(404, {"error": "Endpoint tidak ditemukan."})
            return
        user = self._require_user()
        if not user:
            return
        try:
            payload = self._body()
            state = payload.get("state")
            expected_revision = int(payload.get("revision", -1))
            if not isinstance(state, dict):
                raise ValueError("Data aplikasi harus berupa objek.")
            for key in ("sensors", "reports", "damkarDispatches", "officerTasks", "completedInspections", "activities", "undoHistory"):
                if not isinstance(state.get(key), list):
                    raise ValueError(f"Properti {key} harus berupa daftar.")
            if not isinstance(state.get("thresholds"), dict):
                raise ValueError("Properti thresholds harus berupa objek.")
        except (ValueError, TypeError) as exc:
            self._json(400, {"error": str(exc)})
            return

        try:
            result = save_shared_state(state, expected_revision, user)
        except Exception as exc:
            print(f"Gagal menyimpan state: {exc}")
            self._json(503, {"error": "Database tidak dapat menyimpan data. Periksa koneksi Firebase dan kredensial server."})
            return
        if result["conflict"]:
            self._json(409, {
                "error": "Data telah diperbarui pengguna lain.",
                "revision": result["revision"],
                "state": result["state"],
            })
            return
        self._json(200, {"ok": True, "revision": result["revision"], "state": result["state"]})

    def send_error(self, code, message=None, explain=None):
        if urlparse(self.path).path.startswith("/api/"):
            self._json(code, {"error": message or "Permintaan tidak dapat diproses."})
            return
        super().send_error(code, message, explain)
