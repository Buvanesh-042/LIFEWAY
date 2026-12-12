from flask import Blueprint, jsonify, request

from models.store import store
from utils.validation import error, parse_latlng

hospitals_bp = Blueprint("hospitals", __name__)


@hospitals_bp.get("/hospitals")
def list_hospitals():
    return jsonify(store.hospitals)


@hospitals_bp.get("/hospitals/nearest")
def nearest_hospitals():
    """Hospitals ranked by distance from ?lat=&lng=.
    Optional: repeated ?facility=Trauma&facility=ICU (must have ALL), ?limit=3"""
    try:
        point = parse_latlng(request.args.get("lat"), request.args.get("lng"))
    except ValueError as e:
        return error(f"{e} (query params 'lat' and 'lng' are required)")

    ranked = store.rank_hospitals(point)

    wanted = {f.lower() for f in request.args.getlist("facility")}
    if wanted:
        ranked = [
            h for h in ranked
            if wanted <= {f.lower() for f in h.get("facilities", [])}
        ]

    limit = request.args.get("limit", type=int)
    if limit is not None:
        if limit < 1:
            return error("limit must be a positive integer")
        ranked = ranked[:limit]
    return jsonify(ranked)
