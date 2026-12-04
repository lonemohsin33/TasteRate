# TasteRate – Restaurant Review Platform

Flask (REST API) + React (Vite, Material UI) single-page application.

## Quick Start

### Backend

```bash
cd backend

# Create virtual environment and install dependencies
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Create .env file
touch .env
```

Configure `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/restaurant_db
JWT_SECRET_KEY=your_generated_random_secret
COOKIE_SECURE=false
```

Generate a secure JWT secret:

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Create the PostgreSQL database if it doesn't already exist:

```bash
createdb -U postgres restaurant_db
```

Initialize and apply database migrations:

```bash
# Run only once when setting up migrations for the first time
.venv/bin/flask --app run.py db init

# Generate migration from SQLAlchemy models
.venv/bin/flask --app run.py db migrate -m "Initial database migration"

# Apply migrations to PostgreSQL
.venv/bin/flask --app run.py db upgrade
```

If the migrations directory already exists, skip `db init`.

Seed demo data (optional):

```bash
.venv/bin/flask --app run.py seed-demo
```

Start the backend:

```bash
.venv/bin/python run.py
```

Backend: http://127.0.0.1:5000

### Frontend

```bash
cd frontend

npm install
npm run dev
```

Frontend: http://localhost:5173

The frontend proxies `/api` requests to the backend.

### Demo Accounts

Available after running `seed-demo`.

Password: `Password123`

- `owner1@example.com`
- `owner2@example.com`
- `reviewer1@example.com` through `reviewer6@example.com`

### Tests

```bash
cd backend
.venv/bin/python -m pytest -q
```

---

## Features

| Role | Can do |
|------|--------|
| Reviewer | Browse all restaurants (infinite scroll, sorted by average rating best to worst, cuisine filter), view details, write / edit / delete **one review per restaurant** |
| Owner | See only their own restaurants (infinite scroll), create / edit / delete them. Cannot modify other owners' restaurants or write reviews |

Each restaurant has:
- Title
- Preview image (upload)
- Location
- Description
- Cuisines (1–5)
- Reviews and ratings

---

## API

| Method | Path | Who |
|--------|------|-----|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/cuisines` | Signed in |
| GET | `/api/restaurants?cuisine=<id>&offset=&limit=` | Signed in |
| GET | `/api/restaurants/<id>` | Signed in |
| POST | `/api/restaurants` (multipart) | Owner |
| PUT / DELETE | `/api/restaurants/<id>` | Owning owner |
| GET | `/api/owner/restaurants?offset=&limit=` | Owner |
| GET / POST | `/api/restaurants/<id>/reviews` | Signed in / Reviewer |
| PUT / DELETE | `/api/reviews/<id>` | Review author |

Errors are always returned in this format:

```json
{
  "error": {
    "message": "...",
    "fields": {
      "field": "..."
    }
  }
}
```

The UI displays field-level validation errors inline.

---

## Design Notes

### Security

- Passwords are hashed using Werkzeug's password hashing (scrypt/pbkdf2). Login returns one generic message and equalizes timing for unknown email addresses.
- JWT authentication uses **HTTP-only cookies** instead of LocalStorage. JavaScript cannot directly read the authentication token, reducing token theft through XSS.
- Cookies use `SameSite=Lax` and CSRF protection through Flask-JWT-Extended's double-submit CSRF mechanism. Mutating requests include the `X-CSRF-TOKEN` header.
- `Secure` cookie attribute is enabled in production using `COOKIE_SECURE=true` behind HTTPS.
- Access tokens expire after 8 hours and use sliding expiry: the token is re-issued when less than 1 hour remains.
- JWT signing secret is loaded from environment variables. A strong, randomly generated secret is required for production.
- Authorization is enforced server-side on every endpoint using role and ownership checks. Frontend route guards are for UX only.
- Rate limits are applied to login (10/min) and registration (20/h) per IP.
- Rate limiting uses Flask-Limiter. Development can use in-memory storage; production should use Redis for shared counters across multiple workers.
- Image uploads: file type detected from actual file content (JPEG/PNG/GIF/WebP only; no SVG), 5 MB image limit, random server-side filenames, served with `nosniff` and a locked-down CSP. Old files are removed on replace/delete.
- Maximum request body size is restricted to 6 MB.
- Security response headers include:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: same-origin`
- SQLAlchemy ORM is used for parameterized database queries; React escapes rendered user content.

### Database and Data Integrity

- **PostgreSQL** is used as the primary relational database.
- Database connection is configured through `DATABASE_URL`, keeping credentials outside application code.
- SQLAlchemy models define foreign keys, relationships, unique constraints, check constraints, and indexes.
- Foreign keys use `ON DELETE CASCADE` to maintain referential integrity when users or restaurants are deleted.
- The many-to-many restaurant/cuisine association table uses a composite primary key and cascading foreign keys.
- PostgreSQL enforces foreign-key constraints automatically.
- `avg_rating` and `review_count` are denormalized onto `restaurants` (indexed) so the list sorts and paginates efficiently. They are recomputed from the reviews table inside the same transaction to maintain consistency.
- Ties in rating are broken by review count, then ID, providing deterministic pagination. Unrated restaurants sort last.
- One review per user per restaurant is enforced by a database unique constraint (handles double-submit races → 409).
- Rating is enforced through a database CHECK constraint (1–5).
- Timestamps use timezone-aware PostgreSQL `TIMESTAMP WITH TIME ZONE` columns, with UTC application defaults and database-side defaults.

### Database Migrations

- Flask-Migrate (Alembic) manages database schema changes.
- `db.create_all()` is not used for application schema management.
- Schema changes are tracked through version-controlled migration scripts.
- After modifying SQLAlchemy models, generate and apply migrations:

```bash
flask --app run.py db migrate -m "Describe schema changes"
flask --app run.py db upgrade
```

- `db init` is required only once when setting up the migrations directory.
- Migration files should be committed to version control and applied during deployment.
- Existing data is preserved through incremental schema migrations rather than dropping and recreating tables.

### Application Behaviour and Edge Cases

- Infinite scroll uses offset pagination with client-side de-duplication (ratings can change between pages).
- Stale responses from a previous filter are aborted and ignored.
- The sentinel is re-armed after each page so short pages still load more.
- Network errors show a Retry option.
- Filter is kept in the URL (`?cuisine=`) so back/refresh/bookmarks work. Unknown cuisine IDs return an empty list.
- Any 401 from the API (expired session, deleted user) sends the user back to sign-in.
- Editing a restaurant you don't own shows a clear message and is also enforced by the API with a 403 response.

---

## Configuration Reference

| Variable | Description | Development | Production |
|----------|-------------|-------------|------------|
| `DATABASE_URL` | PostgreSQL connection string | Local PostgreSQL | Production PostgreSQL |
| `JWT_SECRET_KEY` | JWT signing secret | Random generated secret | Strong secret from secret manager |
| `COOKIE_SECURE` | Enables Secure cookie attribute | `false` | `true` |
| `UPLOAD_FOLDER` | Image upload directory | Default uploads directory | Persistent upload storage |

Never commit `.env` or production credentials to version control.

---

## Possible Next Steps

- Keyset (cursor) pagination
- Redis-backed distributed rate limiting
- Image resizing and thumbnails
- Owner replies to reviews
- Frontend tests (Vitest + Testing Library)
- Automated database backups
- Production deployment with Gunicorn and HTTPS
- Centralized logging and monitoring
