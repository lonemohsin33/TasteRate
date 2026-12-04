import os
import uuid

from flask import current_app

from .errors import ValidationError

# Detect type from file content, never from the client-supplied name or mimetype.
# SVG is intentionally not allowed (it can carry scripts).
def _detect(head):
    if head.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if head[:6] in (b"GIF87a", b"GIF89a"):
        return "gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "webp"
    return None


def check_image(file_storage):
    """Returns (bytes, ext) or raises ValidationError."""
    if file_storage is None or not file_storage.filename:
        raise ValidationError({"image": "A preview image is required."})
    max_bytes = current_app.config["MAX_IMAGE_BYTES"]
    data = file_storage.stream.read(max_bytes + 1)
    if not data:
        raise ValidationError({"image": "The uploaded image is empty."})
    if len(data) > max_bytes:
        raise ValidationError({"image": "Image must be 5 MB or smaller."})
    ext = _detect(data[:16])
    if not ext:
        raise ValidationError({"image": "Image must be a JPEG, PNG, GIF or WebP file."})
    return data, ext


def save_image(data, ext):
    filename = f"{uuid.uuid4().hex}.{ext}"
    path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
    with open(path, "wb") as fh:
        fh.write(data)
    return filename


def delete_image(filename):
    if not filename:
        return
    path = os.path.join(current_app.config["UPLOAD_FOLDER"], os.path.basename(filename))
    try:
        os.remove(path)
    except FileNotFoundError:
        pass
    except OSError:
        current_app.logger.warning("Could not delete image %s", path)
