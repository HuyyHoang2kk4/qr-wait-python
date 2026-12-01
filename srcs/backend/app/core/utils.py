import html
import math
import re
import secrets

EARTH_RADIUS_METERS = 6_371_000.0
_HTML_TAG_RE = re.compile(r"<[^>]+>")


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Tính khoảng cách đường chim bay (đơn vị mét) giữa 2 tọa độ GPS bằng công thức Haversine (BRL-002)."""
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
    """Sinh chuỗi token ngẫu nhiên bảo mật (tối đa 64 ký tự) dùng cho qr_token và screen_token."""
    return secrets.token_urlsafe(nbytes)[:64]


def sanitize_display_name(raw_name: str) -> str:
    """Cắt khoảng trắng thừa và loại bỏ thẻ HTML để chống tấn công XSS (Zero-PII NFR-006)."""
    cleaned = _HTML_TAG_RE.sub("", raw_name or "").strip()
    return html.escape(cleaned, quote=False)
