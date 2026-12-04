"""Shared application state persistence for SQLite and Cloud Firestore."""
from __future__ import annotations

import json
import time

from backend.config import FIRESTORE_STATE_DOC
from backend.db import connect_db
from backend.firestore_store import get_firestore_client
from backend.state_merge import merge_state_for_role


def get_shared_state():
    """Fetch the current shared state snapshot and revision number."""
    firestore_client = get_firestore_client()
    if firestore_client is not None:
        collection, document, key = FIRESTORE_STATE_DOC
        snapshot = firestore_client.collection(collection).document(document).collection(key).document("current").get()
        data = snapshot.to_dict() if snapshot.exists else None
        if data and hasattr(data.get("updatedAt"), "isoformat"):
            data["updatedAt"] = data["updatedAt"].isoformat()
        return data

    with connect_db() as db:
        row = db.execute("SELECT state_json, revision, updated_at FROM app_state WHERE id=1").fetchone()
    return {
        "state": json.loads(row["state_json"]) if row["state_json"] else None,
        "revision": row["revision"],
        "updatedAt": row["updated_at"],
    }


def save_shared_state(state: dict, expected_revision: int, user: dict) -> dict:
    """Atomically save shared state and reject stale writes in either database."""
    firestore_client = get_firestore_client()
    if firestore_client is not None:
        from firebase_admin import firestore

        collection, document, key = FIRESTORE_STATE_DOC
        reference = firestore_client.collection(collection).document(document).collection(key).document("current")
        transaction = firestore_client.transaction()

        @firestore.transactional
        def update(tx):
            snapshot = reference.get(transaction=tx)
            current = snapshot.to_dict() if snapshot.exists else None
            current_revision = int((current or {}).get("revision", 0))
            if expected_revision != current_revision:
                return {"conflict": True, "revision": current_revision, "state": (current or {}).get("state")}
            current_state = (current or {}).get("state")
            stored_state = state if current_state is None else merge_state_for_role(current_state, state, user)
            revision = current_revision + 1
            tx.set(reference, {
                "state": stored_state,
                "revision": revision,
                "updatedAt": firestore.SERVER_TIMESTAMP,
                "updatedBy": user["email"],
            })
            return {"conflict": False, "revision": revision, "state": stored_state}

        return update(transaction)

    with connect_db() as db:
        db.execute("BEGIN IMMEDIATE")
        current = db.execute("SELECT revision, state_json FROM app_state WHERE id=1").fetchone()
        if expected_revision != current["revision"]:
            db.execute("ROLLBACK")
            return {
                "conflict": True,
                "revision": current["revision"],
                "state": json.loads(current["state_json"]) if current["state_json"] else None,
            }
        revision = current["revision"] + 1
        current_state = json.loads(current["state_json"]) if current["state_json"] else None
        stored_state = state if current_state is None else merge_state_for_role(current_state, state, user)
        db.execute(
            "UPDATE app_state SET state_json=?, revision=?, updated_at=?, updated_by=? WHERE id=1",
            (json.dumps(stored_state, ensure_ascii=False, separators=(",", ":")), revision, int(time.time()), user["id"]),
        )
        db.execute("COMMIT")
    return {"conflict": False, "revision": revision, "state": stored_state}
