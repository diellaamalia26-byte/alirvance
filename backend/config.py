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

FIREBASE_CREDENTIALS_PATH = os.environ.get("ALIRVANCE_FIREBASE_CREDENTIALS", "").strip()
FIRESTORE_STATE_DOC = ("alirvance", "appState", "shared")

DEMO_USERS = [
    ("warga@alirvance.demo", "Ibu Ratna Sari", "warga", "Warga123!"),
    ("admin@alirvance.demo", "Command Center 112 Surabaya", "admin", "Admin123!"),
    ("petugas@alirvance.demo", "Pak Hendro Prasetyo", "petugas", "Petugas123!"),
]