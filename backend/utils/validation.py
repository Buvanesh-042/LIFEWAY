"""Small request-validation helpers so every route rejects bad input the same way."""

import math


def is_number(x):
    # bool is a subclass of int in Python, so exclude it explicitly
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def parse_latlng(lat, lng):
    """Return [lat, lng] as floats, or raise ValueError with a readable message."""
    try:
        lat, lng = float(lat), float(lng)
    except (TypeError, ValueError):
        raise ValueError("lat and lng must be numbers")
    if not (math.isfinite(lat) and math.isfinite(lng)):
        raise ValueError("lat and lng must be finite numbers")
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):
        raise ValueError("lat must be in [-90, 90] and lng in [-180, 180]")
    return [lat, lng]


def parse_location(value):
    """Validate a JSON `location` of the form [lat, lng]."""
    if not isinstance(value, list) or len(value) != 2 or not all(is_number(v) for v in value):
        raise ValueError("location must be [lat, lng]")
    return parse_latlng(*value)


def error(message, status=400):
    from flask import jsonify
    return jsonify({"error": message}), status
