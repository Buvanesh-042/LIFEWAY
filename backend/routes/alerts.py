from flask import Blueprint, jsonify, request

from models.store import store

alerts_bp = Blueprint("alerts", __name__)


@alerts_bp.get("/alerts")
def list_alerts():
    """Police proximity alerts. Optional: ?junction=<id>"""
    alerts = store.list_alerts()
    junction = request.args.get("junction")
    if junction:
        alerts = [a for a in alerts if str(a.get("junctionId")) == junction]
    return jsonify(alerts)


@alerts_bp.get("/junctions")
def list_junctions():
    return jsonify(store.list_junctions())


@alerts_bp.get("/road-segments")
def list_road_segments():
    return jsonify(store.list_road_segments())
