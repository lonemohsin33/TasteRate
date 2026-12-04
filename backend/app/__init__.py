import logging
import os
import secrets
import sqlite3
from datetime import datetime, timedelta, timezone

from flask import Flask
from flask_jwt_extended import create_access_token, get_jwt, set_access_cookies
from sqlalchemy import event
from sqlalchemy.engine import Engine

from dotenv import load_dotenv
load_dotenv()

from .config import Config
from .extensions import db, jwt, limiter, migrate
from .models import Cuisine




DEFAULT_CUISINES = [
    "American", "BBQ", "Cafe", "Chinese", "French", "Greek", "Indian", "Italian", "Japanese", "Korean",
    "Mediterranean", "Mexican", "Middle Eastern", "Seafood", "Spanish", "Thai", "Vegan", "Vietnamese",
]


@event.listens_for(Engine, "connect")
def _sqlite_fk(dbapi_conn, _record):
    if isinstance(dbapi_conn, sqlite3.Connection):
        cur = dbapi_conn.cursor()
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()


def create_app(overrides=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)
    if overrides:
        app.config.update(overrides)

    if not app.config.get("JWT_SECRET_KEY"):
        logging.getLogger(__name__).warning(
            "JWT_SECRET_KEY not set - using a random key; sessions will not survive a restart.")
        app.config["JWT_SECRET_KEY"] = secrets.token_hex(32)

    os.makedirs(app.instance_path, exist_ok=True)
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)

    jwt.init_app(app)
    limiter.init_app(app)

    from .auth import bp as auth_bp
    from .errors import register_error_handlers
    from .restaurants import bp as restaurants_bp
    app.register_blueprint(auth_bp)
    app.register_blueprint(restaurants_bp)
    register_error_handlers(app)

    @app.after_request
    def refresh_expiring_jwt(response):
        # Sliding session: re-issue the cookie when less than 1h of validity remains.
        try:
            exp = get_jwt()["exp"]
        except (RuntimeError, KeyError):
            return response
        if datetime.now(timezone.utc) + timedelta(hours=1) > datetime.fromtimestamp(exp, timezone.utc):
            from flask_jwt_extended import current_user
            if current_user is not None:
                set_access_cookies(response, create_access_token(identity=current_user))
        return response

    @app.after_request
    def security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "same-origin")
        return response

    with app.app_context():
        db.create_all()
        if Cuisine.query.count() == 0:
            db.session.add_all(Cuisine(name=n) for n in DEFAULT_CUISINES)
            db.session.commit()

    from .seed import register_cli
    register_cli(app)
    return app
