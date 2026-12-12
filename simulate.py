from flask import Blueprint, jsonify

from models.store import store

simulate_bp = Blueprint("simulate", __name__)


@simulate_bp.post("/simulate/reset")
def reset_simulation():
    """Return the single simulated city to its starting state."""
    store.reset()
    return jsonify({"status": "reset"})


@simulate_bp.post("/simulate/trigger-accident")
def trigger_accident():
    """Create a random demo accident so the dispatcher flow can start."""
    return jsonify(store.trigger_accident()), 201
