
from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    Index,
    UniqueConstraint,
    func,
)
from werkzeug.security import check_password_hash, generate_password_hash

from .extensions import db


ROLE_REVIEWER = "reviewer"
ROLE_OWNER = "owner"
ROLES = (ROLE_REVIEWER, ROLE_OWNER)


def utcnow():
    return datetime.now(timezone.utc)


# PostgreSQL returns timezone-aware datetimes with DateTime(timezone=True).
def iso(dt):
    return dt.isoformat() if dt else None


# Many-to-many relationship between restaurants and cuisines.
restaurant_cuisines = db.Table(
    "restaurant_cuisines",
    db.Column(
        "restaurant_id",
        db.Integer,
        db.ForeignKey("restaurants.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    db.Column(
        "cuisine_id",
        db.Integer,
        db.ForeignKey("cuisines.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class User(db.Model):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "role IN ('reviewer', 'owner')",
            name="ck_users_role",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)

    email = db.Column(
        db.String(254),
        unique=True,
        nullable=False,
    )

    name = db.Column(db.String(80), nullable=False)

    password_hash = db.Column(
        db.String(255),
        nullable=False,
    )

    role = db.Column(db.String(20), nullable=False)

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "role": self.role,
        }


class Cuisine(db.Model):
    __tablename__ = "cuisines"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(
        db.String(50),
        unique=True,
        nullable=False,
    )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
        }


class Restaurant(db.Model):
    __tablename__ = "restaurants"

    __table_args__ = (
        Index(
            "ix_restaurants_rating_sort",
            "avg_rating",
            "review_count",
            "id",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)

    owner_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title = db.Column(db.String(120), nullable=False)

    location = db.Column(db.String(200), nullable=False)

    description = db.Column(db.Text, nullable=False)
    website = db.Column(db.String(500), nullable=False)

    image_filename = db.Column(db.String(100), nullable=True)

    # Denormalized for efficient restaurant listing and sorting.
    # Recomputed from the reviews table using refresh_rating().
    avg_rating = db.Column(
        db.Float,
        nullable=False,
        default=0.0,
        server_default="0",
    )

    review_count = db.Column(
        db.Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        onupdate=utcnow,
        server_default=func.now(),
    )

    owner = db.relationship(
        "User",
        lazy="joined",
    )

    cuisines = db.relationship(
        "Cuisine",
        secondary=restaurant_cuisines,
        lazy="selectin",
        order_by="Cuisine.name",
    )

    reviews = db.relationship(
        "Review",
        back_populates="restaurant",
        cascade="all, delete-orphan",
        passive_deletes=True,
        lazy="dynamic",
    )

    @property
    def image_url(self):
        return (
            f"/api/uploads/{self.image_filename}"
            if self.image_filename
            else None
        )

    def refresh_rating(self):
        count, avg = (
            db.session.query(
                func.count(Review.id),
                func.avg(Review.rating),
            )
            .filter(Review.restaurant_id == self.id)
            .one()
        )

        self.review_count = int(count or 0)
        self.avg_rating = round(float(avg), 2) if avg is not None else 0.0

    def to_dict(self, viewer=None):
        return {
            "id": self.id,
            "title": self.title,
            "location": self.location,
            "description": self.description,
            "website": self.website,
            "image_url": self.image_url,
            "cuisines": [c.to_dict() for c in self.cuisines],
            "avg_rating": self.avg_rating if self.review_count else None,
            "review_count": self.review_count,
            "owner": {
                "id": self.owner.id,
                "name": self.owner.name,
            },
            "is_mine": viewer is not None and viewer.id == self.owner_id,
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }


class Review(db.Model):
    __tablename__ = "reviews"

    __table_args__ = (
        UniqueConstraint(
            "restaurant_id",
            "user_id",
            name="uq_reviews_one_per_user",
        ),
        CheckConstraint(
            "rating BETWEEN 1 AND 5",
            name="ck_reviews_rating",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)

    restaurant_id = db.Column(
        db.Integer,
        db.ForeignKey("restaurants.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    rating = db.Column(db.Integer, nullable=False)

    comment = db.Column(
        db.Text,
        nullable=False,
        default="",
        server_default="",
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        onupdate=utcnow,
        server_default=func.now(),
    )

    restaurant = db.relationship(
        "Restaurant",
        back_populates="reviews",
    )

    author = db.relationship(
        "User",
        lazy="joined",
    )

    def to_dict(self):
        return {
            "id": self.id,
            "restaurant_id": self.restaurant_id,
            "rating": self.rating,
            "comment": self.comment,
            "author": {
                "id": self.author.id,
                "name": self.author.name,
            },
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }
