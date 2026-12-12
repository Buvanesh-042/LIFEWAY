from flask import Blueprint, jsonify, request

from models.store import store
from utils.validation import error, parse_location

incidents_bp = Blueprint("incidents", __name__)

INCIDENT_TYPES = ("Road accident", "Fire", "Medical")
MAX_NOTE_LENGTH = 500


@incidents_bp.get("/incidents")
def list_incidents():
    return jsonify(store.list_incidents())


@incidents_bp.post("/incidents")
def create_incident():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return error("request body must be a JSON object")

    incident_type = body.get("type")
    if incident_type not in INCIDENT_TYPES:
        return error("type must be one of " + ", ".join(f"'{t}'" for t in INCIDENT_TYPES))

    try:
        location = parse_location(body.get("location"))
    except ValueError as e:
        return error(str(e))

    note = body.get("note", "")
    if not isinstance(note, str):
        return error("note must be text")
    note = note.strip()[:MAX_NOTE_LENGTH]

    return jsonify(store.create_incident(incident_type, location, note)), 201


@incidents_bp.get("/incidents/<incident_id>/nearest-vehicles")
def nearest_vehicles(incident_id):
    incident = store.get_incident(incident_id)
    if incident is None:
        return error(f"No incident with id '{incident_id}'", 404)
    return jsonify(store.rank_vehicles_for_incident(incident["type"], incident["location"]))


@incidents_bp.post("/incidents/<incident_id>/assign")
def assign_vehicle(incident_id):
    body = request.get_json(silent=True)
    vehicle_id = body.get("vehicleId") if isinstance(body, dict) else None
    if not vehicle_id:
        return error("vehicleId is required")

    # Look both up first so the 404 says which one is missing.
    if store.get_incident(incident_id) is None:
        return error(f"No incident with id '{incident_id}'", 404)
    if store.get_vehicle(vehicle_id) is None:
        return error(f"No vehicle with id '{vehicle_id}'", 404)

    incident, vehicle = store.assign_vehicle(incident_id, vehicle_id)
    if incident is None:
        return error("could not assign this vehicle to this incident", 409)
    return jsonify({"incident": incident, "vehicle": vehicle})
