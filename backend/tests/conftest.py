import io
import struct
import zlib

import pytest

from app import create_app
from app.extensions import db


@pytest.fixture
def app(tmp_path):
    app = create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite://",
        "JWT_SECRET_KEY": "test-secret-key-that-is-long-enough-1234",
        "UPLOAD_FOLDER": str(tmp_path / "uploads"),
        "RATELIMIT_ENABLED": False,
    })
    yield app
    with app.app_context():
        db.session.remove()
        db.drop_all()


def png_bytes():
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    raw = zlib.compress(b"\x00\xff\x00\x00")
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", raw) + chunk(b"IEND", b""))


class Api:
    """Test client wrapper that handles the CSRF double-submit header like the real frontend."""

    def __init__(self, client):
        self.c = client

    def _headers(self):
        cookie = self.c.get_cookie("csrf_access_token")
        return {"X-CSRF-TOKEN": cookie.value} if cookie else {}

    def get(self, url, **kw):
        return self.c.get(url, **kw)

    def post(self, url, **kw):
        return self.c.post(url, headers=self._headers(), **kw)

    def put(self, url, **kw):
        return self.c.put(url, headers=self._headers(), **kw)

    def delete(self, url, **kw):
        return self.c.delete(url, headers=self._headers(), **kw)

    def register(self, email, role, name="Test User", password="Password1"):
        r = self.post("/api/auth/register", json={"email": email, "password": password, "name": name, "role": role})
        assert r.status_code == 201, r.json
        return r.json["user"]

    def create_restaurant(self, title="Test Place", cuisine_ids=(1,), image=True, **extra):
        data = {"title": title, "location": "Main Street 1", "description": "A lovely test restaurant.",
                "cuisine_ids": [str(c) for c in cuisine_ids], **extra}
        if image:
            data["image"] = (io.BytesIO(png_bytes()), "photo.png")
        return self.post("/api/restaurants", data=data, content_type="multipart/form-data")


@pytest.fixture
def make_api(app):
    return lambda: Api(app.test_client())
