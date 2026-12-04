"""Role-based merge rules for shared application state."""
from __future__ import annotations


def _merge_warga_state(merged: dict, current: dict, incoming: dict, user: dict) -> None:
    """Allow warga users to append their own new reports and matching 112 dispatches."""
    current_reports = list(current.get("reports") or [])
    incoming_reports = list(incoming.get("reports") or [])
    current_report_ids = {item.get("id") for item in current_reports}
    current_by_id = {item.get("id"): item for item in current_reports}

    new_reports = [
        item for item in incoming_reports
        if item.get("id") not in current_report_ids
        and item.get("reporter") == user["name"]
        and item.get("status") == "Baru"
    ]
    merged["reports"] = new_reports + current_reports

    owned_ids = {item.get("id") for item in merged["reports"] if item.get("reporter") == user["name"]}
    for item in incoming_reports:
        existing = current_by_id.get(item.get("id"))
        if existing and item.get("id") in owned_ids and item.get("status") == "Damkar Meluncur":
            existing["status"] = "Damkar Meluncur"

    current_undo = list(current.get("undoHistory") or [])
    current_undo_ids = {item.get("id") for item in current_undo}
    merged["undoHistory"] = (current_undo + [
        item for item in incoming.get("undoHistory", [])
        if item.get("id") not in current_undo_ids
        and item.get("reportId") in owned_ids
        and item.get("nextStatus") == "Damkar Meluncur"
    ])[-50:]

    current_dispatches = list(current.get("damkarDispatches") or [])
    dispatch_ids = {item.get("id") for item in current_dispatches}
    owned_locations = [item.get("location", "") for item in current_reports if item.get("reporter") == user["name"]]
    new_dispatches = [
        item for item in incoming.get("damkarDispatches", [])
        if item.get("id") not in dispatch_ids
        and any(
            location and (location in item.get("location", "") or item.get("location", "") in location)
            for location in owned_locations
        )
    ]
    merged["damkarDispatches"] = new_dispatches + current_dispatches


def _merge_petugas_state(merged: dict, current: dict, incoming: dict) -> None:
    """Allow petugas users to complete assigned tasks and update dispatch logs."""
    pending_tasks = list(current.get("officerTasks") or [])
    pending_ids = {item.get("id") for item in pending_tasks}
    completed = list(current.get("completedInspections") or [])
    completed_ids = {item.get("id") for item in completed}

    additions = [
        item for item in incoming.get("completedInspections", [])
        if item.get("id") in pending_ids and item.get("id") not in completed_ids
    ]
    valid_completed_ids = {item.get("id") for item in additions}
    merged["completedInspections"] = additions + completed
    merged["officerTasks"] = [item for item in pending_tasks if item.get("id") not in valid_completed_ids]

    current_dispatches = list(current.get("damkarDispatches") or [])
    dispatch_ids = {item.get("id") for item in current_dispatches}
    merged["damkarDispatches"] = [
        item for item in incoming.get("damkarDispatches", []) if item.get("id") not in dispatch_ids
    ] + current_dispatches


def merge_state_for_role(current: dict, incoming: dict, user: dict) -> dict:
    """Apply only the parts of shared state the signed-in role may change."""
    if user["role"] == "admin":
        return incoming

    merged = dict(current)
    current_activities = list(current.get("activities") or [])
    current_activity_ids = {item.get("id") for item in current_activities}
    new_activities = [item for item in incoming.get("activities", []) if item.get("id") not in current_activity_ids]

    if user["role"] == "warga":
        _merge_warga_state(merged, current, incoming, user)
    elif user["role"] == "petugas":
        _merge_petugas_state(merged, current, incoming)

    merged["activities"] = (current_activities + new_activities)[-200:]
    return merged
