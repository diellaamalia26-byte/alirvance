"""Configuration constants for the ALIRVANCE local server."""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "alirvance.sqlite3"

HOST = "0.0.0.0"
PORT = int(os.environ.get("PORT", 8000))

PBKDF2_ROUNDS = 240_000
SESSION_TTL = 12 * 60 * 60
MAX_BODY_BYTES = 10 * 1024 * 1024
MAX_UPLOAD_BYTES = 600 * 1024


def _resolve_firebase_credentials() -> str:
    for env_name in (
        "ALIRVANCE_FIREBASE_CREDENTIALS",
        "FIREBASE_CREDENTIALS",
        "GOOGLE_APPLICATION_CREDENTIALS",
    ):
        val = os.environ.get(env_name, "").strip()
        if val:
            return val

    # Fallback otomatis jika ada file JSON service account di folder proyek atau data
    candidates: list[Path] = []
    for folder in (ROOT, DATA_DIR, ROOT / "backend"):
        if folder.exists():
            candidates.extend(folder.glob("*firebase*.json"))
            candidates.extend(folder.glob("*alirvance*.json"))
            candidates.extend(folder.glob("*service-account*.json"))

    for path in candidates:
        if path.is_file():
            return str(path.resolve())
    return ""


FIREBASE_CREDENTIALS_PATH = _resolve_firebase_credentials()
FIRESTORE_STATE_DOC = ("alirvance", "appState", "shared")

DEMO_USERS = [
    ("warga@alirvance.demo", "Ibu Ratna Sari", "warga", "Warga123!"),
    ("admin@alirvance.demo", "Command Center 112 Surabaya", "admin", "Admin123!"),
    ("petugas@alirvance.demo", "Pak Hendro Prasetyo", "petugas", "Petugas123!"),
]