"""Geo helpers shared by the simulation — a Python port of frontend src/utils/geo.js
so both sides compute distance and ETA the same way."""

import math

EARTH_RADIUS_KM = 6371.0
DEFAULT_SPEED_KMH = 32  # average urban emergency-vehicle speed (assumption)


def haversine_km(p1, p2):
    """Straight-line (great-circle) distance in km between two [lat, lng] points."""
    lat1, lng1 = p1
    lat2, lng2 = p2
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lng / 2) ** 2
    )
    return EARTH_RADIUS_KM * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def meters_between(p1, p2):
    return haversine_km(p1, p2) * 1000


def eta_minutes(km, speed_kmh=DEFAULT_SPEED_KMH):
    """Whole minutes to cover `km`; never less than 1."""
    if speed_kmh <= 0:
        raise ValueError("speed_kmh must be positive")
    return max(1, round((km / speed_kmh) * 60))


def lerp_point(a, b, t):
    """Point a fraction t (0..1) of the way from a to b; t is clamped."""
    t = max(0.0, min(1.0, t))
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]


def direction_label(from_point, to_point):
    """Compass side the vehicle approaches *from*, given where it is heading."""
    d_lat = to_point[0] - from_point[0]
    d_lng = to_point[1] - from_point[1]
    if abs(d_lat) > abs(d_lng):
        return "From South" if d_lat > 0 else "From North"
    return "From West" if d_lng > 0 else "From East"
