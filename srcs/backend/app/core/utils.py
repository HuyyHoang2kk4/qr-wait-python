import html
import math
import re
import secrets

EARTH_RADIUS_METERS = 6_371_000.0
_HTML_TAG_RE = re.compile(r"<[^>]+>")


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance in meters using the Haversine formula (BRL-002).

    Formula: d = 2R * arcsin(sqrt(sin^2(dphi/2) + cos(phi1)*cos(phi2)*sin^2(dlambda/2)))
    """
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    c = 2 * math.asin(math.sqrt(a))
    return EARTH_RADIUS_METERS * c


def generate_secure_token(nbytes: int = 32) -> str:
    """Generate URL-safe cryptographic token (up to 64 chars) for qr_token & screen_token."""
    return secrets.token_urlsafe(nbytes)[:64]


def sanitize_display_name(raw_name: str) -> str:
    """Trim whitespace and strip HTML tags/entities to prevent stored XSS (Zero-PII NFR-006)."""
    cleaned = _HTML_TAG_RE.sub("", raw_name or "").strip()
    return html.escape(cleaned, quote=False)
