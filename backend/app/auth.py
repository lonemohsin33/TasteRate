from functools import wraps

from flask import Blueprint, jsonify
from flask_jwt_extended import (create_access_token, current_user, jwt_required, set_access_cookies,unset_jwt_cookies)
from sqlalchemy.exc import IntegrityError
from werkzeug.security import check_password_hash, generate_password_hash

from .errors import ApiError
from .extensions import db, jwt, limiter
from .models import User
from .validators import get_json_object, validate_login, validate_registration

bp = Blueprint("auth", __name__, url_prefix="/api/auth")

# Used to equalise timing when the email does not exist (avoid user enumeration via timing).
_DUMMY_HASH = generate_password_hash("not-a-real-password-0")


@jwt.user_identity_loader
def _identity(user):
    return str(user.id)


@jwt.user_lookup_loader
def _lookup(_header, payload):
    try:
        return db.session.get(User, int(payload["sub"]))
    except (KeyError, ValueError, TypeError):
        return None


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            if current_user.role not in roles:
                raise ApiError(403, "You don't have permission to do that.")
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def _auth_response(user, status=200):
    resp = jsonify(user=user.to_dict())
    set_access_cookies(resp, create_access_token(identity=user))
    return resp, status


@bp.post("/register")
@limiter.limit("20 per hour")
def register():
    data = validate_registration(get_json_object())
    if User.query.filter_by(email=data["email"]).first():
        raise ApiError(409, "An account with this email already exists.",
                       {"email": "An account with this email already exists."})
    user = User(email=data["email"], name=data["name"], role=data["role"])
    user.set_password(data["password"])
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:  # concurrent registration with the same email
        db.session.rollback()
        raise ApiError(409, "An account with this email already exists.",
                       {"email": "An account with this email already exists."})
    return _auth_response(user, 201)


@bp.post("/login")
@limiter.limit("10 per minute")
def login():
    data = validate_login(get_json_object())
    user = User.query.filter_by(email=data["email"]).first()
    if user is None:
        check_password_hash(_DUMMY_HASH, data["password"])
        raise ApiError(401, "Invalid email or password.")
    if not user.check_password(data["password"]):
        raise ApiError(401, "Invalid email or password.")
    return _auth_response(user)


@bp.post("/logout")
def logout():
    resp = jsonify(ok=True)
    unset_jwt_cookies(resp)
    return resp


@bp.get("/me")
@jwt_required()
def me():
    return jsonify(user=current_user.to_dict())
