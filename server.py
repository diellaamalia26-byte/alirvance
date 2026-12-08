"""ALIRVANCE local API, SQLite demo authentication, and Firestore-backed shared data."""
from __future__ import annotations

import argparse
import os
from http.server import ThreadingHTTPServer

from backend.db import initialize_db
from backend.firestore_store import initialize_firestore, is_firestore_enabled
from backend.handler import Handler


def main() -> None:
    """Parse CLI flags, initialize storage, and run the HTTP server."""
    env_port = int(os.environ.get("PORT", "8000"))
    default_host = "0.0.0.0" if "PORT" in os.environ else "127.0.0.1"

    parser = argparse.ArgumentParser(description="Jalankan ALIRVANCE dengan SQLite atau Firebase Firestore untuk state aplikasi.")
    parser.add_argument("--host", default=default_host, help="Default 127.0.0.1 di lokal, otomatis 0.0.0.0 saat PORT diatur cloud.")
    parser.add_argument("--port", default=env_port, type=int)
    args = parser.parse_args()

    initialize_db()
    try:
        initialize_firestore()
    except Exception as exc:
        raise SystemExit(f"Firebase tidak dapat diinisialisasi: {exc}") from exc

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"ALIRVANCE berjalan di http://{args.host}:{args.port}")
    print(f"Database state dan media: {'Firebase Firestore' if is_firestore_enabled() else 'SQLite (lokal)'}; akun dan sesi: SQLite")
    print("Akun demo: warga@alirvance.demo / Warga123! | admin@alirvance.demo / Admin123! | petugas@alirvance.demo / Petugas123!")
    print("Tekan Ctrl+C untuk berhenti.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer ALIRVANCE dihentikan.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()