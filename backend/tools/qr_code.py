"""QR Code Generator — uses the `qrcode` library with Pillow."""

import base64
from io import BytesIO

import qrcode
from pydantic import BaseModel, Field, field_validator
from qrcode.exceptions import DataOverflowError

from tools.errors import ToolInputError


class QRRequest(BaseModel):
    content: str
    size: int = Field(10, ge=1)    # box_size
    border: int = Field(4, ge=0)   # quiet zone boxes
    theme: str = "dark"     # "dark" or "light"
    transparent: bool = False

    @field_validator('content')
    @classmethod
    def content_not_empty(cls, v):
        if not v.strip():
            raise ValueError('Content cannot be empty')
        return v

class QRResponse(BaseModel):
    image_base64: str       # PNG encoded as base64 data URI

def generate_qr(request: QRRequest) -> QRResponse:
    """Generate a QR code PNG and return it as a base64 data URI."""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=request.size,
        border=request.border,
    )
    qr.add_data(request.content)
    try:
        qr.make(fit=True)
    except (DataOverflowError, ValueError) as e:  # which one depends on the qrcode version
        raise ToolInputError("This text is too long for a QR code. Try something shorter.") from e

    fill_color = "black" if request.theme == "dark" else "white"
    back_color = "white" if request.theme == "dark" else "black"

    img = qr.make_image(fill_color=fill_color, back_color=back_color).convert("RGBA")

    if request.transparent:
        datas = img.getdata()
        new_data = []
        bg_rgb = (255, 255, 255) if request.theme == "dark" else (0, 0, 0)
        for item in datas:
            if item[:3] == bg_rgb:
                new_data.append((255, 255, 255, 0))
            else:
                new_data.append(item)
        img.putdata(new_data)
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")

    return QRResponse(image_base64=f"data:image/png;base64,{encoded}")