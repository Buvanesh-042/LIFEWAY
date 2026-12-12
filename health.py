from flask import Blueprint, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health():
    """Lets the frontend navbar badge decide 'Live backend' vs 'Local simulation'."""
    return jsonify({"status": "ok"})
