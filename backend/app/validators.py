import re

from flask import request

from .errors import ApiError, ValidationError
from .models import ROLES

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")


def get_json_object():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ApiError(400, "Request body must be a JSON object.")
    return data


def _text(data, field, errors, *, min_len, max_len, required=True, label=None):
    label = label or field.replace("_", " ").capitalize()
    value = data.get(field)
    if value is None or (isinstance(value, str) and not value.strip()):
        if required:
            errors[field] = f"{label} is required."
        return "" if not required else None
    if not isinstance(value, str):
        errors[field] = f"{label} must be text."
        return None
    value = value.strip()
    if "\x00" in value:
        errors[field] = f"{label} contains invalid characters."
    elif len(value) < min_len:
        errors[field] = f"{label} must be at least {min_len} characters."
    elif len(value) > max_len:
        errors[field] = f"{label} must be at most {max_len} characters."
    return value


def _email(data, errors):
    email = _text(data, "email", errors, min_len=3, max_len=254, label="Email")
    if email and "email" not in errors and not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    return email.lower() if email else email


def validate_registration(data):
    errors = {}
    email = _email(data, errors)
    name = _text(data, "name", errors, min_len=2, max_len=80, label="Name")
    password = data.get("password")
    if not isinstance(password, str) or not password:
        errors["password"] = "Password is required."
    elif len(password) < 8 or len(password) > 128:
        errors["password"] = "Password must be between 8 and 128 characters."
    elif not (re.search(r"[A-Za-z]", password) and re.search(r"\d", password)):
        errors["password"] = "Password must contain at least one letter and one number."
    role = data.get("role")
    if role not in ROLES:
        errors["role"] = "Choose either 'reviewer' or 'owner'."
    if errors:
        raise ValidationError(errors)
    return {"email": email, "name": name, "password": password, "role": role}


def validate_login(data):
    errors = {}
    email = _email(data, errors)
    password = data.get("password")
    if not isinstance(password, str) or not password:
        errors["password"] = "Password is required."
    elif len(password) > 128:
        errors["password"] = "Invalid password."
    if errors:
        raise ValidationError(errors)
    return {"email": email, "password": password}


MAX_CUISINES = 5


def validate_restaurant(form):
    """Validates multipart form fields. Returns (clean_data, errors) so the caller can merge image errors."""
    errors = {}
    data = {
        "title": _text(form, "title", errors, min_len=2, max_len=120, label="Title"),
        "location": _text(form, "location", errors, min_len=2, max_len=200, label="Location"),
        "description": _text(form, "description", errors, min_len=10, max_len=2000, label="Description"),
        "website": _text(form, "website", errors, min_len=0, max_len=500, required=True,
        label= "Website")
    }
    raw_ids = form.getlist("cuisine_ids")
    ids = []
    for raw in raw_ids:
        try:
            value = int(raw)
            if value <= 0:
                raise ValueError
        except (TypeError, ValueError):
            errors["cuisine_ids"] = "Invalid cuisine selection."
            break
        if value not in ids:
            ids.append(value)
    if "cuisine_ids" not in errors:
        if not ids:
            errors["cuisine_ids"] = "Select at least one cuisine."
        elif len(ids) > MAX_CUISINES:
            errors["cuisine_ids"] = f"Select at most {MAX_CUISINES} cuisines."
    data["cuisine_ids"] = ids
    return data, errors


def validate_review(data):
    errors = {}
    rating = data.get("rating")
    # bool is a subclass of int in Python - reject it explicitly
    if isinstance(rating, bool) or not isinstance(rating, int) or not 1 <= rating <= 5:
        errors["rating"] = "Rating must be a whole number from 1 to 5."
    comment = _text(data, "comment", errors, min_len=0, max_len=1000, required=False, label="Comment")
    if errors:
        raise ValidationError(errors)
    return {"rating": rating, "comment": comment or ""}


def pagination_args(default_limit=12, max_limit=50):
    def _int(name, default, lo, hi):
        raw = request.args.get(name)
        if raw is None or raw == "":
            return default
        try:
            value = int(raw)
        except ValueError:
            raise ApiError(400, f"'{name}' must be an integer.")
        if not lo <= value <= hi:
            raise ApiError(400, f"'{name}' must be between {lo} and {hi}.")
        return value

    return _int("limit", default_limit, 1, max_limit), _int("offset", 0, 0, 1_000_000)
