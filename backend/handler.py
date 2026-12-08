"""HTTP request handler serving static assets and local API endpoints."""
from __future__ import annotations

import hashlib
import json
import re
import secrets
import sqlite3
import time
from http.server import SimpleHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

try:
    from firebase_admin import auth as firebase_auth
    from firebase_admin import messaging as firebase_messaging
except ImportError:
    firebase_auth = None
    firebase_messaging = None

import backend.db as db_mod
from backend.config import MAX_BODY_BYTES, ROOT
from backend.db import (
    authenticate_user,
    delete_session,
    get_user_by_token,
    register_warga_user,
    update_user_password,
)
from backend.firestore_store import is_firestore_enabled, read_uploaded_photo, store_uploaded_photo
from backend.state_store import get_shared_state, save_shared_state


def _get_db_context():
    for attr in ("db_conn", "get_db", "connect_db", "_connect", "connect"):
        fn = getattr(db_mod, attr, None)
        if callable(fn):
            return fn()
    db_path = getattr(db_mod, "DB_PATH", ROOT / "data" / "alirvance.sqlite3")
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def _hash_session_token(token: str) -> str:
    for attr in ("hash_token", "_hash_token"):
        fn = getattr(db_mod, attr, None)
        if callable(fn):
            return fn(token)
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _ensure_fcm_table(db: sqlite3.Connection) -> None:
    db.execute(
        """
        CREATE TABLE IF NOT EXISTS fcm_tokens (
            token TEXT PRIMARY KEY,
            user_id INTEGER,
            role TEXT DEFAULT 'warga',
            updated_at INTEGER NOT NULL
        )
        """
    )


def _broadcast_fcm_alert(title: str, body: str, url: str = "/") -> dict:
    if not is_firestore_enabled() or firebase_messaging is None:
        return {"sent": 0, "reason": "fcm_unavailable"}

    with _get_db_context() as db:
        _ensure_fcm_table(db)
        rows = db.execute("SELECT token FROM fcm_tokens").fetchall()
        tokens = [r["token"] for r in rows if r["token"]]

    if not tokens:
        return {"sent": 0, "reason": "no_registered_tokens"}

    sent_count = 0
    invalid_tokens: list[str] = []

    for token in tokens:
        msg = firebase_messaging.Message(
            notification=firebase_messaging.Notification(title=title, body=body),
            data={"title": title, "body": body, "url": url},
            token=token,
        )
        try:
            firebase_messaging.send(msg)
            sent_count += 1
        except Exception as exc:
            err_text = str(exc).lower()
            if "not-found" in err_text or "unregistered" in err_text or "invalid" in err_text:
                invalid_tokens.append(token)

    if invalid_tokens:
        with _get_db_context() as db:
            _ensure_fcm_table(db)
            db.executemany("DELETE FROM fcm_tokens WHERE token = ?", [(t,) for t in invalid_tokens])

    return {"sent": sent_count, "cleaned": len(invalid_tokens)}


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

    def _handle_post_fcm_token(self, payload: dict) -> None:
        fcm_token = str(payload.get("token", "")).strip()
        if len(fcm_token) < 20 or len(fcm_token) > 512:
            self._json(400, {"error": "Token FCM tidak valid."})
            return

        session_token = self._bearer_token()
        user = get_user_by_token(session_token) if session_token else None
        user_id = user["id"] if user else None
        role = user["role"] if user else str(payload.get("role", "warga"))[:20]
        now = int(time.time())

        with _get_db_context() as db:
            _ensure_fcm_table(db)
            db.execute(
                """
                INSERT INTO fcm_tokens(token, user_id, role, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(token) DO UPDATE SET
                    user_id = COALESCE(excluded.user_id, fcm_tokens.user_id),
                    role = excluded.role,
                    updated_at = excluded.updated_at
                """,
                (fcm_token, user_id, role, now),
            )
        self._json(200, {"ok": True})

    def _handle_post_notify_alert(self, payload: dict) -> None:
        user = self._require_user()
        if not user:
            return
        title = str(payload.get("title", "ALIRVANCE — Peringatan Banjir")).strip()[:120]
        body = str(payload.get("body", "Status tinggi muka air sungai Surabaya meningkat.")).strip()[:280]
        url = str(payload.get("url", "/")).strip()[:200] or "/"
        result = _broadcast_fcm_alert(title, body, url)
        self._json(200, {"ok": True, **result})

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

    def _handle_post_set_password(self, payload: dict) -> None:
        user = self._require_user()
        if not user:
            return
        new_password = str(payload.get("password", ""))
        if len(new_password) < 8 or len(new_password) > 128:
            self._json(400, {"error": "Kata sandi baru harus berisi 8–128 karakter."})
            return
        try:
            update_user_password(user["email"], new_password)
        except ValueError as exc:
            self._json(404, {"error": str(exc)})
            return
        self._json(200, {"ok": True, "message": "Kata sandi login manual berhasil disimpan."})

    def _handle_post_login(self, payload: dict) -> None:
        email = str(payload.get("email", "")).strip().lower()
        password = str(payload.get("password", ""))
        auth = authenticate_user(email, password)
        if not auth:
            self._json(401, {"error": "Email atau kata sandi tidak sesuai."})
            return
        self._json(200, auth)

    def _handle_post_google_auth(self, payload: dict) -> None:
        id_token = str(payload.get("idToken", "")).strip()
        if not id_token:
            self._json(400, {"error": "Token Google tidak ditemukan."})
            return
        if not is_firestore_enabled() or firebase_auth is None:
            self._json(503, {"error": "Firebase server belum aktif. Jalankan server dengan kredensial Firebase."})
            return
        try:
            decoded = firebase_auth.verify_id_token(id_token)
        except Exception as exc:
            print(f"Verifikasi token Google gagal: {exc}")
            self._json(401, {"error": "Token Google tidak valid atau sudah kedaluwarsa."})
            return

        email = str(decoded.get("email", "")).strip().lower()
        name = str(decoded.get("name") or email.split("@")[0] or "Warga ALIRVANCE").strip()[:80]
        if not email:
            self._json(400, {"error": "Akun Google tidak memiliki alamat email."})
            return

        internal_pass = secrets.token_urlsafe(24)
        try:
            register_warga_user(name, email, internal_pass)
        except sqlite3.IntegrityError:
            pass

        with _get_db_context() as db:
            row = db.execute("SELECT id, email, name, role FROM users WHERE email = ?", (email,)).fetchone()
            if not row:
                self._json(500, {"error": "Gagal menyiapkan profil akun warga."})
                return
            token = secrets.token_urlsafe(32)
            now = int(time.time())
            expires = now + 86400 * 7
            session_cols = [r[1] for r in db.execute("PRAGMA table_info(sessions)").fetchall()]
            db.execute("DELETE FROM sessions WHERE expires_at <= ?", (now,))
            col_names = ["token_hash", "user_id", "expires_at"]
            col_vals = [_hash_session_token(token), row["id"], expires]
            if "created_at" in session_cols:
                col_names.append("created_at")
                col_vals.append(now)
            placeholders = ", ".join("?" for _ in col_names)
            db.execute(
                f"INSERT INTO sessions({', '.join(col_names)}) VALUES ({placeholders})",
                tuple(col_vals),
            )
            auth = {
                "token": token,
                "user": {
                    "id": row["id"],
                    "email": row["email"],
                    "name": row["name"],
                    "role": row["role"],
                },
            }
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
        if path == "/api/fcm-token":
            self._handle_post_fcm_token(payload)
            return
        if path == "/api/notify-alert":
            self._handle_post_notify_alert(payload)
            return
        if path == "/api/register":
            self._handle_post_register(payload)
            return
        if path == "/api/set-password":
            self._handle_post_set_password(payload)
            return
        if path == "/api/login":
            self._handle_post_login(payload)
            return
        if path == "/api/google-auth":
            self._handle_post_google_auth(payload)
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

        prev_snapshot = None
        try:
            prev_snapshot = get_shared_state()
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

        prev_state = (prev_snapshot or {}).get("state") or {}
        prev_reports = prev_state.get("reports") or []
        curr_reports = state.get("reports") or []
        if len(curr_reports) > len(prev_reports) and curr_reports:
            newest = curr_reports[0]
            loc = newest.get("location", "Surabaya")
            cat = newest.get("category", "Genangan")
            _broadcast_fcm_alert(
                f"Laporan Banjir Baru: {loc}",
                f"{cat} — {newest.get('desc', 'Segera cek dashboard ALIRVANCE.')}",
            )

        self._json(200, {"ok": True, "revision": result["revision"], "state": result["state"]})

    def send_error(self, code, message=None, explain=None):
        if urlparse(self.path).path.startswith("/api/"):
            self._json(code, {"error": message or "Permintaan tidak dapat diproses."})
            return
        super().send_error(code, message, explain)