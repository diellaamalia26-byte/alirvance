"""Firebase Firestore initialization and photo media storage helpers."""
from __future__ import annotations

import base64
import binascii
import json
import time
import uuid

from backend.config import FIREBASE_CREDENTIALS_PATH, FIRESTORE_STATE_DOC, MAX_UPLOAD_BYTES
from backend.db import connect_db

_firestore_client = None


def get_firestore_client():
    """Return the initialized Firestore client, or None when using SQLite only."""
    return _firestore_client


def is_firestore_enabled() -> bool:
    """Return True if Firestore has been initialized."""
    return _firestore_client is not None


def _decode_image_data_url(data_url: str) -> tuple[str, bytes]:
    """Validate and decode a base64 image data URL within MAX_UPLOAD_BYTES."""
    if not isinstance(data_url, str) or "," not in data_url:
        raise ValueError("Format foto tidak valid.")
    header, encoded = data_url.split(",", 1)
    mime_type = header[5:].split(";", 1)[0].lower() if header.startswith("data:") else ""
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if mime_type not in allowed or ";base64" not in header:
        raise ValueError("Gunakan foto JPG, PNG, atau WebP.")
    try:
        content = base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("Isi file foto tidak valid.") from exc
    if not content or len(content) > MAX_UPLOAD_BYTES:
        raise ValueError("Ukuran foto setelah kompresi maksimal 600 KB.")
    return mime_type, content


def migrate_inline_photos(state: dict) -> dict:
    """Move old data-URL photos out of the shared snapshot before Firestore migration."""
    image_fields = [
        ("reports", "photo"),
        ("completedInspections", "beforePhoto"),
        ("completedInspections", "afterPhoto"),
    ]
    for collection_name, field_name in image_fields:
        for item in state.get(collection_name, []) or []:
            data_url = item.get(field_name)
            if not isinstance(data_url, str) or not data_url.startswith("data:image/"):
                continue
            try:
                mime_type, content = _decode_image_data_url(data_url)
                media_id = uuid.uuid4().hex
                _firestore_client.collection("alirvanceMedia").document(media_id).set({
                    "content": content,
                    "contentType": mime_type,
                    "uploadedBy": "sqlite-migration",
                    "createdAt": time.time(),
                })
                item[field_name] = f"firestore-media/{media_id}"
            except Exception:
                item[field_name] = ""
                print(f"Foto lama pada {collection_name}.{field_name} dilewati saat migrasi (format/ukuran tidak didukung).")
    return state


def initialize_firestore():
    """Use Firestore for shared application state when credentials are configured."""
    global _firestore_client
    if not FIREBASE_CREDENTIALS_PATH:
        return None
    try:
        import firebase_admin
        from firebase_admin import credentials, firestore
    except ImportError as exc:
        raise RuntimeError("Firebase aktif tetapi paket belum terpasang. Jalankan: pip install -r requirements.txt") from exc

    try:
        firebase_admin.get_app()
    except ValueError:
        firebase_admin.initialize_app(credentials.Certificate(FIREBASE_CREDENTIALS_PATH))
    _firestore_client = firestore.client()

    # Carry forward an existing shared SQLite snapshot once when Firebase is empty.
    collection, document, key = FIRESTORE_STATE_DOC
    reference = _firestore_client.collection(collection).document(document).collection(key).document("current")
    if not reference.get().exists:
        with connect_db() as db:
            row = db.execute("SELECT state_json, revision, updated_at FROM app_state WHERE id=1").fetchone()
        if row and row["state_json"]:
            migrated_state = migrate_inline_photos(json.loads(row["state_json"]))
            reference.set({
                "state": migrated_state,
                "revision": row["revision"],
                "updatedAt": row["updated_at"],
                "migratedFrom": "sqlite",
            })
    return _firestore_client


def store_uploaded_photo(data_url: str, user: dict) -> str:
    """Persist an uploaded photo into Firestore media storage and return its reference path."""
    if _firestore_client is None:
        raise RuntimeError("Firebase Firestore belum dikonfigurasi.")
    mime_type, content = _decode_image_data_url(data_url)
    media_id = uuid.uuid4().hex
    _firestore_client.collection("alirvanceMedia").document(media_id).set({
        "content": content,
        "contentType": mime_type,
        "uploadedBy": str(user["id"]),
        "createdAt": time.time(),
    })
    return f"firestore-media/{media_id}"


def read_uploaded_photo(media_id: str) -> dict | None:
    """Fetch an uploaded photo document by ID from Firestore."""
    if _firestore_client is None:
        return None
    photo = _firestore_client.collection("alirvanceMedia").document(media_id).get()
    if not photo.exists:
        return None
    return photo.to_dict() or {}
