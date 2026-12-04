"""`flask --app run seed-demo` - populates demo users, restaurants and reviews."""
import random
import struct
import zlib

import click

from .extensions import db
from .images import save_image
from .models import ROLE_OWNER, ROLE_REVIEWER, Cuisine, Restaurant, Review, User

DEMO_PASSWORD = "Password123"

NAMES = ["Golden Fork", "Spice Route", "Blue Lagoon", "Olive & Vine", "Dragon Wok", "Taco Fiesta", "Le Petit Bistro",
         "Sakura House", "Smoke Pit", "Green Bowl", "Seoul Kitchen", "Pho Real", "Casa Tapas", "Athena Grill",
         "Harbor Catch", "Maple Diner", "Curry Leaf", "Bella Napoli", "Bangkok Street", "Cedar Tree", "Brew & Bean",
         "Paris Corner", "Ramen Lab", "Lone Star BBQ", "Fresh Garden", "Kimchi Bar", "Saigon Nights",
         "Paella Club", "Santorini Blue", "Oyster Bay", "Burger Barn", "Tandoor Flame"]
CITIES = ["Downtown, Springfield", "Riverside Ave, Portland", "5th Street, Austin", "Harbor Rd, Seattle",
          "Main St, Boston", "Market Sq, Denver", "Elm Street, Chicago", "Sunset Blvd, Los Angeles"]
COMMENTS = ["Absolutely loved it!", "Great food, slow service.", "Would come back.", "Not my favourite.",
            "Best meal I've had this month.", "Decent value for money.", "Cozy atmosphere and friendly staff.", ""]


def _png(width, height, c1, c2):
    rows = []
    for y in range(height):
        t = y / (height - 1)
        px = bytes(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
        rows.append(b"\x00" + px * width)
    raw = zlib.compress(b"".join(rows), 9)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", raw) + chunk(b"IEND", b""))


def register_cli(app):
    @app.cli.command("seed-demo")
    def seed_demo():
        if User.query.filter_by(email="owner1@example.com").first():
            click.echo("Demo data already present.")
            return
        rng = random.Random(42)
        owners = [User(email=f"owner{i}@example.com", name=f"Owner {i}", role=ROLE_OWNER) for i in (1, 2)]
        reviewers = [User(email=f"reviewer{i}@example.com", name=f"Reviewer {i}", role=ROLE_REVIEWER)
                     for i in range(1, 7)]
        for u in owners + reviewers:
            u.set_password(DEMO_PASSWORD)
        db.session.add_all(owners + reviewers)
        db.session.flush()

        cuisines = Cuisine.query.all()
        for i, name in enumerate(NAMES):
            c1 = [rng.randint(60, 255) for _ in range(3)]
            c2 = [rng.randint(0, 120) for _ in range(3)]
            r = Restaurant(owner_id=owners[i % 2].id, title=name, location=rng.choice(CITIES),
                           description=f"{name} serves delicious dishes in a welcoming setting. "
                                       "Fresh ingredients, friendly staff and a menu that changes with the seasons.",
                           image_filename=save_image(_png(480, 300, c1, c2), "png"),
                           cuisines=rng.sample(cuisines, rng.randint(1, 3)))
            db.session.add(r)
            db.session.flush()
            for reviewer in rng.sample(reviewers, rng.randint(0, len(reviewers))):
                db.session.add(Review(restaurant_id=r.id, user_id=reviewer.id, rating=rng.randint(1, 5),
                                      comment=rng.choice(COMMENTS)))
            db.session.flush()
            r.refresh_rating()
        db.session.commit()
        click.echo(f"Seeded {len(NAMES)} restaurants. Log in with owner1@example.com / reviewer1@example.com "
                   f"(password: {DEMO_PASSWORD}).")
