"""SQLite database connection, schema setup, and authentication helpers."""
from __future__ import annotations

import hashlib
import hmac
import secrets
import sqlite3
import time

from backend.config import DATA_DIR, DB_PATH, DEMO_USERS, PBKDF2_ROUNDS, SESSION_TTL


def connect_db() -> sqlite3.Connection:
    """Open a SQLite connection with row access and foreign keys enabled."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys=ON")
    return connection


def password_digest(password: str, salt: bytes) -> bytes:
    """Derive a PBKDF2-HMAC-SHA256 password digest."""
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ROUNDS)


def hash_token(token: str) -> str:
    """Hash a bearer session token with SHA-256."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def initialize_db() -> None:
    """Create SQLite tables and seed demo accounts if missing."""
    with connect_db() as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                name TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('warga', 'admin', 'petugas')),
                salt BLOB NOT NULL,
                password_hash BLOB NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS app_state (
                id INTEGER PRIMARY KEY CHECK(id = 1),
                state_json TEXT,
                revision INTEGER NOT NULL DEFAULT 0,
                updated_at INTEGER,
                updated_by INTEGER REFERENCES users(id)
            );
            INSERT OR IGNORE INTO app_state(id, state_json, revision) VALUES (1, NULL, 0);
            """
        )
        for email, name, role, password in DEMO_USERS:
            salt = secrets.token_bytes(16)
            db.execute(
                "INSERT OR IGNORE INTO users(email,name,role,salt,password_hash,created_at) VALUES(?,?,?,?,?,?)",
                (email, name, role, salt, password_digest(password, salt), int(time.time())),
            )


def get_user_by_token(token: str) -> dict | None:
    """Return the user record for an active session token, or None."""
    now = int(time.time())
    with connect_db() as db:
        row = db.execute(
            "SELECT users.id, users.email, users.name, users.role "
            "FROM sessions JOIN users ON users.id=sessions.user_id "
            "WHERE sessions.token_hash=? AND sessions.expires_at>?",
            (hash_token(token), now),
        ).fetchone()
    return dict(row) if row else None


def delete_session(token: str) -> None:
    """Remove a session token from SQLite."""
    with connect_db() as db:
        db.execute("DELETE FROM sessions WHERE token_hash=?", (hash_token(token),))


def register_warga_user(name: str, email: str, password: str) -> None:
    """Insert a new warga account into SQLite and sync to Firebase Firestore if enabled."""
    from backend.firestore_store import fetch_user_from_firestore, is_firestore_enabled, sync_user_to_firestore

    clean_email = email.strip().lower()
    if is_firestore_enabled():
        existing_remote = fetch_user_from_firestore(clean_email)
        if existing_remote is not None:
            raise sqlite3.IntegrityError("Email sudah terdaftar di Firebase.")

    salt = secrets.token_bytes(16)
    digest = password_digest(password, salt)
    created_at = int(time.time())

    with connect_db() as db:
        db.execute(
            "INSERT INTO users(email,name,role,salt,password_hash,created_at) VALUES(?,?,?,?,?,?)",
            (clean_email, name, "warga", salt, digest, created_at),
        )

    if is_firestore_enabled():
        try:
            sync_user_to_firestore(
                email=clean_email,
                name=name,
                role="warga",
                salt=salt,
                password_hash=digest,
                created_at=created_at,
            )
        except Exception as exc:
            # Batalkan insert SQLite bila gagal masuk ke Firestore agar tidak sukses palsu
            with connect_db() as db:
                db.execute("DELETE FROM users WHERE email = ?", (clean_email,))
            raise RuntimeError(f"Gagal menyimpan akun ke Firebase Firestore: {exc}") from exc


def update_user_password(email: str, new_password: str) -> None:
    """Update user password in SQLite and sync to Firebase Firestore."""
    from backend.firestore_store import is_firestore_enabled, sync_user_to_firestore

    clean_email = email.strip().lower()
    salt = secrets.token_bytes(16)
    digest = password_digest(new_password, salt)

    with connect_db() as db:
        row = db.execute("SELECT email, name, role, created_at FROM users WHERE email = ?", (clean_email,)).fetchone()
        if not row:
            raise ValueError("Akun tidak ditemukan.")
        db.execute(
            "UPDATE users SET salt = ?, password_hash = ? WHERE email = ?",
            (salt, digest, clean_email),
        )

    if is_firestore_enabled():
        try:
            sync_user_to_firestore(
                email=clean_email,
                name=row["name"],
                role=row["role"],
                salt=salt,
                password_hash=digest,
                created_at=row["created_at"],
            )
        except Exception as exc:
            raise RuntimeError(f"Gagal menyinkronkan kata sandi ke Firebase Firestore: {exc}") from exc


def authenticate_user(email: str, password: str) -> dict | None:
    """Verify credentials (checking Firestore fallback if enabled) and issue a new session token."""
    from backend.firestore_store import fetch_user_from_firestore, is_firestore_enabled

    clean_email = email.strip().lower()
    with connect_db() as db:
        row = db.execute("SELECT * FROM users WHERE email=?", (clean_email,)).fetchone()
        if not row and is_firestore_enabled():
            fetch_user_from_firestore(clean_email)
            row = db.execute("SELECT * FROM users WHERE email=?", (clean_email,)).fetchone()

        if not row or not hmac.compare_digest(password_digest(password, row["salt"]), row["password_hash"]):
            return None
        token = secrets.token_urlsafe(32)
        now = int(time.time())
        db.execute("DELETE FROM sessions WHERE expires_at<=?", (now,))
        db.execute(
            "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
            (hash_token(token), row["id"], now + SESSION_TTL),
        )
    return {
        "token": token,
        "user": {"email": row["email"], "name": row["name"], "role": row["role"]},
    }