import io

from conftest import png_bytes


# ---------- Auth ----------

def test_register_login_me_logout(make_api):
    api = make_api()
    user = api.register("Alice@Example.com", "reviewer")
    assert user["email"] == "alice@example.com" and user["role"] == "reviewer"
    assert api.get("/api/auth/me").json["user"]["id"] == user["id"]

    api.post("/api/auth/logout")
    assert api.get("/api/auth/me").status_code == 401

    r = api.post("/api/auth/login", json={"email": "alice@example.com", "password": "Password1"})
    assert r.status_code == 200
    assert api.get("/api/auth/me").status_code == 200


def test_register_validation(make_api):
    api = make_api()
    r = api.post("/api/auth/register", json={"email": "bad", "password": "short", "name": "", "role": "admin"})
    assert r.status_code == 400
    assert set(r.json["error"]["fields"]) == {"email", "password", "name", "role"}
    assert api.post("/api/auth/register", data="not json").status_code == 400
    assert api.post("/api/auth/register", json=["list"]).status_code == 400


def test_duplicate_email_rejected(make_api):
    make_api().register("dup@example.com", "owner")
    r = make_api().post("/api/auth/register",
                        json={"email": "DUP@example.com", "password": "Password1", "name": "X Y", "role": "reviewer"})
    assert r.status_code == 409


def test_login_wrong_credentials_generic_message(make_api):
    make_api().register("bob@example.com", "reviewer")
    api = make_api()
    wrong_pw = api.post("/api/auth/login", json={"email": "bob@example.com", "password": "Nope12345"})
    no_user = api.post("/api/auth/login", json={"email": "ghost@example.com", "password": "Nope12345"})
    assert wrong_pw.status_code == no_user.status_code == 401
    assert wrong_pw.json == no_user.json


def test_csrf_required_for_mutations(make_api):
    api = make_api()
    api.register("o@example.com", "owner")
    r = api.c.post("/api/restaurants", data={"title": "x"}, content_type="multipart/form-data")  # no CSRF header
    assert r.status_code == 403


def test_unauthenticated_access_denied(make_api):
    api = make_api()
    assert api.get("/api/restaurants").status_code == 401
    assert api.get("/api/restaurants/1").status_code == 401


# ---------- Restaurants CRUD & authorization ----------

def test_owner_crud_and_ownership(make_api):
    owner = make_api(); owner.register("owner@example.com", "owner")
    other = make_api(); other.register("other@example.com", "owner")
    reviewer = make_api(); reviewer.register("rev@example.com", "reviewer")

    r = owner.create_restaurant(cuisine_ids=(1, 2))
    assert r.status_code == 201, r.json
    rid = r.json["restaurant"]["id"]
    assert r.json["restaurant"]["image_url"].startswith("/api/uploads/")
    assert owner.get(r.json["restaurant"]["image_url"]).status_code == 200

    # reviewers can't create; other owners can't modify
    assert reviewer.create_restaurant().status_code == 403
    upd = {"title": "Hijacked", "location": "Somewhere", "description": "Not my restaurant at all.",
           "cuisine_ids": ["1"]}
    assert other.put(f"/api/restaurants/{rid}", data=upd, content_type="multipart/form-data").status_code == 403
    assert other.delete(f"/api/restaurants/{rid}").status_code == 403

    # owner sees only their own
    other.create_restaurant(title="Other's place")
    mine = owner.get("/api/owner/restaurants").json["items"]
    assert [x["id"] for x in mine] == [rid]
    assert reviewer.get("/api/owner/restaurants").status_code == 403

    # update without image keeps the image
    old_img = mine[0]["image_url"]
    upd["title"] = "Renamed"
    r = owner.put(f"/api/restaurants/{rid}", data=upd, content_type="multipart/form-data")
    assert r.status_code == 200 and r.json["restaurant"]["title"] == "Renamed"
    assert r.json["restaurant"]["image_url"] == old_img

    # update with new image replaces + deletes old file
    upd["image"] = (io.BytesIO(png_bytes()), "new.png")
    r = owner.put(f"/api/restaurants/{rid}", data=upd, content_type="multipart/form-data")
    assert r.json["restaurant"]["image_url"] != old_img
    assert owner.get(old_img).status_code == 404

    assert owner.delete(f"/api/restaurants/{rid}").status_code == 204
    assert owner.get(f"/api/restaurants/{rid}").status_code == 404
    assert owner.delete(f"/api/restaurants/{rid}").status_code == 404


def test_restaurant_validation(make_api):
    owner = make_api(); owner.register("owner@example.com", "owner")
    r = owner.post("/api/restaurants", data={"title": " ", "cuisine_ids": ["abc"]}, content_type="multipart/form-data")
    assert r.status_code == 400
    assert {"title", "location", "description", "cuisine_ids", "image"} <= set(r.json["error"]["fields"])

    assert owner.create_restaurant(cuisine_ids=(9999,)).status_code == 400
    assert owner.create_restaurant(cuisine_ids=(1, 2, 3, 4, 5, 6)).status_code == 400
    assert owner.create_restaurant(image=False).status_code == 400

    fake = {"title": "Fake", "location": "Street", "description": "An svg pretending to be an image.",
            "cuisine_ids": ["1"], "image": (io.BytesIO(b"<svg onload=alert(1)>"), "x.png")}
    r = owner.post("/api/restaurants", data=fake, content_type="multipart/form-data")
    assert r.status_code == 400 and "image" in r.json["error"]["fields"]

    assert owner.post("/api/restaurants", json={"title": "x"}).status_code == 415


# ---------- Listing: sorting, filtering, pagination ----------

def test_listing_sorted_filtered_paginated(make_api):
    owner = make_api(); owner.register("owner@example.com", "owner")
    ids = [owner.create_restaurant(title=f"R{i}", cuisine_ids=(1 if i % 2 else 2,)).json["restaurant"]["id"]
           for i in range(5)]
    reviewers = []
    for i in range(3):
        rv = make_api(); rv.register(f"r{i}@example.com", "reviewer"); reviewers.append(rv)
    # ids[3] avg 5, ids[1] avg 4, ids[0] avg 2, others unrated
    for rv in reviewers:
        rv.post(f"/api/restaurants/{ids[3]}/reviews", json={"rating": 5})
    reviewers[0].post(f"/api/restaurants/{ids[1]}/reviews", json={"rating": 4})
    reviewers[0].post(f"/api/restaurants/{ids[0]}/reviews", json={"rating": 2})

    api = reviewers[0]
    page1 = api.get("/api/restaurants?limit=2").json
    page2 = api.get(f"/api/restaurants?limit=2&offset={page1['next_offset']}").json
    page3 = api.get(f"/api/restaurants?limit=2&offset={page2['next_offset']}").json
    order = [r["id"] for r in page1["items"] + page2["items"] + page3["items"]]
    assert order[:3] == [ids[3], ids[1], ids[0]]
    assert len(set(order)) == 5 and page3["next_offset"] is None
    assert page1["items"][0]["avg_rating"] == 5 and page1["items"][0]["review_count"] == 3

    filtered = api.get("/api/restaurants?cuisine=1").json["items"]
    assert {r["id"] for r in filtered} == {ids[1], ids[3]}
    assert api.get("/api/restaurants?cuisine=9999").json["items"] == []
    assert api.get("/api/restaurants?cuisine=abc").status_code == 400
    assert api.get("/api/restaurants?limit=0").status_code == 400
    assert api.get("/api/restaurants?offset=-1").status_code == 400


# ---------- Reviews ----------

def test_reviews_rules(make_api):
    owner = make_api(); owner.register("owner@example.com", "owner")
    rid = owner.create_restaurant().json["restaurant"]["id"]
    a = make_api(); a.register("a@example.com", "reviewer")
    b = make_api(); b.register("b@example.com", "reviewer")

    assert owner.post(f"/api/restaurants/{rid}/reviews", json={"rating": 5}).status_code == 403
    for bad in (0, 6, 3.5, "5", True, None):
        assert a.post(f"/api/restaurants/{rid}/reviews", json={"rating": bad}).status_code == 400
    assert a.post("/api/restaurants/999/reviews", json={"rating": 5}).status_code == 404

    r = a.post(f"/api/restaurants/{rid}/reviews", json={"rating": 4, "comment": "  Nice  "})
    assert r.status_code == 201 and r.json["review"]["comment"] == "Nice"
    review_id = r.json["review"]["id"]
    assert a.post(f"/api/restaurants/{rid}/reviews", json={"rating": 5}).status_code == 409

    b.post(f"/api/restaurants/{rid}/reviews", json={"rating": 1})
    assert a.get(f"/api/restaurants/{rid}").json["restaurant"]["avg_rating"] == 2.5
    assert a.get(f"/api/restaurants/{rid}").json["restaurant"]["my_review"]["id"] == review_id

    assert b.put(f"/api/reviews/{review_id}", json={"rating": 1}).status_code == 403
    assert b.delete(f"/api/reviews/{review_id}").status_code == 403

    r = a.put(f"/api/reviews/{review_id}", json={"rating": 5})
    assert r.json["restaurant"]["avg_rating"] == 3.0
    r = a.delete(f"/api/reviews/{review_id}")
    assert r.json["restaurant"]["avg_rating"] == 1.0 and r.json["restaurant"]["review_count"] == 1

    assert len(a.get(f"/api/restaurants/{rid}/reviews").json["items"]) == 1

    # deleting the restaurant cascades its reviews
    owner.delete(f"/api/restaurants/{rid}")
    assert a.get(f"/api/restaurants/{rid}/reviews").status_code == 404
