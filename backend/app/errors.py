import logging

from flask import jsonify, request
from werkzeug.exceptions import HTTPException

from .extensions import db, jwt

log = logging.getLogger(__name__)


class ApiError(Exception):
    def __init__(self, status, message, fields=None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.fields = fields or {}


class ValidationError(ApiError):
    def __init__(self, fields, message="Please correct the highlighted fields."):
        super().__init__(400, message, fields)


def error_response(status, message, fields=None):
    body = {"error": {"message": message}}
    if fields:
        body["error"]["fields"] = fields
    return jsonify(body), status


def register_error_handlers(app):
    @app.errorhandler(ApiError)
    def _api_error(e):
        return error_response(e.status, e.message, e.fields)

    @app.errorhandler(413)
    def _too_large(_e):
        return error_response(413, "The upload is too large. Images must be 5 MB or smaller.",
                              {"image": "Image must be 5 MB or smaller."})

    @app.errorhandler(429)
    def _rate_limited(_e):
        return error_response(429, "Too many attempts. Please wait a moment and try again.")

    @app.errorhandler(HTTPException)
    def _http(e):
        return error_response(e.code, e.description if e.code != 404 else "Not found.")

    @app.errorhandler(Exception)
    def _unhandled(e):
        db.session.rollback()
        log.exception("Unhandled error on %s %s", request.method, request.path)
        return error_response(500, "Something went wrong on our side. Please try again.")

    # JWT failures -> consistent JSON 401s
    @jwt.unauthorized_loader
    def _missing(reason):
        if "csrf" in str(reason).lower():
            return error_response(403, "Security token missing. Please refresh the page and try again.")
        return error_response(401, "Please sign in to continue.")

    @jwt.invalid_token_loader
    def _invalid(reason):
        return error_response(401, "Your session is invalid. Please sign in again.")

    @jwt.expired_token_loader
    def _expired(_header, _payload):
        return error_response(401, "Your session has expired. Please sign in again.")

    @jwt.user_lookup_error_loader
    def _user_gone(_header, _payload):
        return error_response(401, "Your account no longer exists. Please sign in again.")
