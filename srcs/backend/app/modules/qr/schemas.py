from enum import Enum

from app.core.schemas import CamelModel


class PosterFormat(str, Enum):
    PDF = "pdf"
    PNG = "png"


class PosterPaper(str, Enum):
    A4 = "A4"
    A5 = "A5"
    DESK = "DESK"


class RotateQrResponse(CamelModel):
    qr_token: str
    qr_url: str
