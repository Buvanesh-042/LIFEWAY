from flask import Blueprint, jsonify, request

from models.store import store

vehicles_bp = Blueprint("vehicles", __name__)


@vehicles_bp.get("/vehicles")
def list_vehicles():
    """All vehicles. Optional filters: ?type=Ambulance&status=Available"""
    vehicles = store.list_vehicles()
    vtype = request.args.get("type")
    status = request.args.get("status")
    if vtype:
        vehicles = [v for v in vehicles if str(v.get("type", "")).lower() == vtype.lower()]
    if status:
        vehicles = [v for v in vehicles if str(v.get("status", "")).lower() == status.lower()]
    return jsonify(vehicles)


@vehicles_bp.get("/vehicles/<vehicle_id>")
def get_vehicle(vehicle_id):
    vehicle = store.get_vehicle(vehicle_id)
    if vehicle is None:
        return jsonify({"error": f"No vehicle with id '{vehicle_id}'"}), 404
    return jsonify(vehicle)
