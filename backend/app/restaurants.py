from flask import Blueprint, current_app, jsonify, request, send_from_directory
from flask_jwt_extended import current_user, jwt_required
from sqlalchemy.exc import IntegrityError

from .auth import role_required
from .errors import ApiError, ValidationError
from .extensions import db
from .images import check_image, delete_image, save_image
from .models import ROLE_OWNER, ROLE_REVIEWER, Cuisine, Restaurant, Review
from .validators import get_json_object, pagination_args, validate_restaurant, validate_review

bp = Blueprint("restaurants", __name__, url_prefix="/api")


def _page(query, limit, offset, serialize):
    rows = query.limit(limit + 1).offset(offset).all()
    has_more = len(rows) > limit
    rows = rows[:limit]
    return jsonify(items=[serialize(r) for r in rows], next_offset=offset + limit if has_more else None)


def _get_restaurant(restaurant_id):
    restaurant = db.session.get(Restaurant, restaurant_id)
    if restaurant is None:
        raise ApiError(404, "Restaurant not found.")
    return restaurant


def _get_owned_restaurant(restaurant_id):
    restaurant = _get_restaurant(restaurant_id)
    if restaurant.owner_id != current_user.id:
        raise ApiError(403, "You can only modify restaurants you own.")
    return restaurant


def _require_multipart():
    if request.mimetype != "multipart/form-data":
        raise ApiError(415, "Restaurant data must be sent as multipart/form-data.")


def _load_cuisines(ids, errors):
    if not ids or "cuisine_ids" in errors:
        return []
    cuisines = Cuisine.query.filter(Cuisine.id.in_(ids)).all()
    if len(cuisines) != len(ids):
        errors["cuisine_ids"] = "One or more selected cuisines do not exist."
    return cuisines


# ---------- Cuisines ----------

@bp.get("/cuisines")
@jwt_required()
def list_cuisines():
    return jsonify(items=[c.to_dict() for c in Cuisine.query.order_by(Cuisine.name).all()])


# ---------- Restaurants ----------

@bp.get("/restaurants")
@jwt_required()
def list_restaurants():
    limit, offset = pagination_args()
    query = Restaurant.query
    cuisine = request.args.get("cuisine")

    if cuisine:
        try:
            cuisine_id = int(cuisine)
        except ValueError:
            raise ApiError(400, "'cuisine' must be a cuisine id.")
        query = query.filter(Restaurant.cuisines.any(Cuisine.id == cuisine_id))
    # Best rated first; ties broken by number of reviews, then id for a stable, deterministic order
    min_rating = request.args.get("min_rating")
    if min_rating not in (None, ""):
        try:
            min_rating_value = float(min_rating)
        except ValueError:
            raise ApiError(
                400,"'min_rating' must be a number."
            )
        if not 1<= min_rating_value <=5:
            raise ApiError(
                400, 
                "'min_rating' mus be between 1 to 5."
            )
        query = query.filter(
            Restaurant.avg_rating >= min_rating_value
        )
    query = query.order_by(Restaurant.avg_rating.desc(), Restaurant.review_count.desc(), Restaurant.id.desc())
    return _page(query, limit, offset, lambda r: r.to_dict(current_user))


@bp.get("/owner/restaurants")
@role_required(ROLE_OWNER)
def list_my_restaurants():
    limit, offset = pagination_args()
    query = Restaurant.query.filter_by(owner_id=current_user.id).order_by(Restaurant.id.desc())
    return _page(query, limit, offset, lambda r: r.to_dict(current_user))


@bp.get("/restaurants/<int:restaurant_id>")
@jwt_required()
def get_restaurant(restaurant_id):
    restaurant = _get_restaurant(restaurant_id)
    data = restaurant.to_dict(current_user)
    my_review = None
    if current_user.role == ROLE_REVIEWER:
        review = Review.query.filter_by(restaurant_id=restaurant.id, user_id=current_user.id).first()
        my_review = review.to_dict() if review else None
    data["my_review"] = my_review
    return jsonify(restaurant=data)


@bp.post("/restaurants")
@role_required(ROLE_OWNER)
def create_restaurant():
    _require_multipart()
    data, errors = validate_restaurant(request.form)
    cuisines = _load_cuisines(data["cuisine_ids"], errors)
    image = None
    try:
        image = check_image(request.files.get("image"))
    except ValidationError as e:
        errors.update(e.fields)
    if errors:
        raise ValidationError(errors)

    filename = save_image(*image)
    restaurant = Restaurant(owner_id=current_user.id, title=data["title"], location=data["location"],
                            description=data["description"], image_filename=filename, cuisines=cuisines, website=data["website"])
    db.session.add(restaurant)
    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        delete_image(filename)  # don't leave orphaned files around
        raise
    return jsonify(restaurant=restaurant.to_dict(current_user)), 201


@bp.put("/restaurants/<int:restaurant_id>")
@role_required(ROLE_OWNER)
def update_restaurant(restaurant_id):
    restaurant = _get_owned_restaurant(restaurant_id)
    _require_multipart()
    data, errors = validate_restaurant(request.form)
    cuisines = _load_cuisines(data["cuisine_ids"], errors)
    image = None
    upload = request.files.get("image")
    if upload is not None and upload.filename:  # image is optional on update
        try:
            image = check_image(upload)
        except ValidationError as e:
            errors.update(e.fields)
    if errors:
        raise ValidationError(errors)

    old_filename = restaurant.image_filename
    new_filename = save_image(*image) if image else None
    restaurant.title = data["title"]
    restaurant.location = data["location"]
    restaurant.description = data["description"]
    restaurant.cuisines = cuisines
    restaurant.website = data["website"]
    if new_filename:
        restaurant.image_filename = new_filename
    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        delete_image(new_filename)
        raise
    if new_filename:
        delete_image(old_filename)
    return jsonify(restaurant=restaurant.to_dict(current_user))


@bp.delete("/restaurants/<int:restaurant_id>")
@role_required(ROLE_OWNER)
def delete_restaurant(restaurant_id):
    restaurant = _get_owned_restaurant(restaurant_id)
    filename = restaurant.image_filename
    db.session.delete(restaurant)
    db.session.commit()
    delete_image(filename)
    return "", 204


# ---------- Reviews ----------

def _get_own_review(review_id):
    review = db.session.get(Review, review_id)
    if review is None:
        raise ApiError(404, "Review not found.")
    if review.user_id != current_user.id:
        raise ApiError(403, "You can only modify your own reviews.")
    return review


def _review_payload(review, restaurant, status=200):
    return jsonify(review=review.to_dict() if review else None,
                   restaurant={"id": restaurant.id, "review_count": restaurant.review_count,
                               "avg_rating": restaurant.avg_rating if restaurant.review_count else None}), status


@bp.get("/restaurants/<int:restaurant_id>/reviews")
@jwt_required()
def list_reviews(restaurant_id):
    _get_restaurant(restaurant_id)
    limit, offset = pagination_args(default_limit=10)
    query = Review.query.filter_by(restaurant_id=restaurant_id).order_by(Review.created_at.desc(), Review.id.desc())
    return _page(query, limit, offset, lambda r: r.to_dict())


@bp.post("/restaurants/<int:restaurant_id>/reviews")
@role_required(ROLE_REVIEWER)
def create_review(restaurant_id):
    restaurant = _get_restaurant(restaurant_id)
    data = validate_review(get_json_object())
    conflict = ApiError(409, "You have already reviewed this restaurant. Edit your existing review instead.")
    if Review.query.filter_by(restaurant_id=restaurant.id, user_id=current_user.id).first():
        raise conflict
    review = Review(restaurant_id=restaurant.id, user_id=current_user.id, **data)
    db.session.add(review)
    try:
        db.session.flush()
        restaurant.refresh_rating()
        db.session.commit()
    except IntegrityError:  # race: two simultaneous submissions
        db.session.rollback()
        raise conflict
    return _review_payload(review, restaurant, 201)


@bp.put("/reviews/<int:review_id>")
@role_required(ROLE_REVIEWER)
def update_review(review_id):
    review = _get_own_review(review_id)
    data = validate_review(get_json_object())
    review.rating = data["rating"]
    review.comment = data["comment"]
    db.session.flush()
    review.restaurant.refresh_rating()
    db.session.commit()
    return _review_payload(review, review.restaurant)


@bp.delete("/reviews/<int:review_id>")
@role_required(ROLE_REVIEWER)
def delete_review(review_id):
    review = _get_own_review(review_id)
    restaurant = review.restaurant
    db.session.delete(review)
    db.session.flush()
    restaurant.refresh_rating()
    db.session.commit()
    return _review_payload(None, restaurant)


# ---------- Uploaded images ----------

@bp.get("/uploads/<path:filename>")
def uploaded_file(filename):
    resp = send_from_directory(current_app.config["UPLOAD_FOLDER"], filename, max_age=31536000)
    resp.headers["Content-Security-Policy"] = "default-src 'none'"
    return resp
