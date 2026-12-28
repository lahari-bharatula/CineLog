# CineLog

A full-stack movie tracking and social platform inspired by Letterboxd. Track what you watch, rate and review films, build custom lists, and maintain a personal movie diary.

## Features

- **Authentication** — Register, login, JWT-based sessions
- **Movie Discovery** — Trending, popular, top-rated, and search via TMDB
- **Watchlist & Watched** — Track movies you want to see and have seen
- **Half-Star Ratings** — Rate films from 0.5 to 5 stars in half-star increments
- **Watched Dates** — Record when you watched each film
- **Movie Diary** — Chronological log with year/month filters and pagination
- **Reviews** — Write, edit, and delete text reviews for watched films
- **User Profiles** — Bio, stats, rating distribution, favorite movies
- **Custom Lists** — Create up to 50 lists, add/remove/reorder movies
- **Security** — Helmet headers, rate limiting, input validation, CORS

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Zustand 5, React Router 7 |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL (Supabase), Prisma 6 |
| Auth | JWT + bcrypt |
| External API | TMDB API v3 (server-side proxy) |
| Testing | Vitest, Supertest, React Testing Library |

## Architecture

```
Frontend (React SPA)
  → Axios → Backend API (Express)
                → Prisma ORM → PostgreSQL
                → TMDB API (server-side only)
```

All TMDB requests are proxied through the backend — the API token never reaches the client.

## Local Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database (or Supabase/Neon hosted)
- TMDB API access token ([themoviedb.org](https://www.themoviedb.org/settings/api))

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database URL, JWT secret, and TMDB token
npx prisma generate
npx prisma db push
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your API URL
npm run dev
```

The app runs at `http://localhost:5173` with the API at `http://localhost:5000`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (pooled URL if using Neon pooler) |
| `DIRECT_URL` | Direct (non-pooled) PostgreSQL connection string for migrations |
| `JWT_SECRET` | Secret key for JWT signing (use a strong random value) |
| `TMDB_ACCESS_TOKEN` | TMDB API v3 Bearer token |
| `PORT` | Server port (default: 5000) |
| `CORS_ORIGIN` | Allowed frontend origin (default: `http://localhost:5173`) |
| `NODE_ENV` | `development` or `production` |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (e.g., `http://localhost:5000/api`) |

## Database

The schema uses Prisma with PostgreSQL. Models:

- **User** — email, username, hashed password, bio
- **UserMovie** — movieId, status (WATCHLIST/WATCHED), rating, watchedAt, review
- **FavoriteMovie** — up to 4 pinned favorites per user
- **UserList** / **ListMovie** — custom ordered movie lists

### Migrations

The project uses Prisma Migrate for version-controlled schema changes.

**Development** — create and apply a new migration:

```bash
cd backend
npx prisma migrate dev --name describe_your_change
```

**Production** — apply pending migrations (never creates or modifies migration files):

```bash
cd backend
npm run migrate:deploy
```

**Baselining an existing database** — if the database already has tables from `db push` and no `_prisma_migrations` table, mark the initial migration as already applied:

```bash
cd backend
npx prisma migrate resolve --applied 0_init
```

This tells Prisma "this migration is already reflected in the database" without running the SQL. After this, `prisma migrate deploy` will only run future migrations.

**Important:**
- Never run `prisma migrate dev` against production — it can reset data.
- Never run `prisma db push` against production — it can drop columns.
- Always review generated SQL in `prisma/migrations/` before deploying.
- The `DIRECT_URL` env var must point to a non-pooled connection for migrations to work.

## Running Tests

### Backend (135 tests)

```bash
cd backend
npm test
```

### Frontend (8 tests)

```bash
cd frontend
npm test
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Login, returns JWT

### Movies (authenticated)
- `POST /api/movies/watchlist` — Add to watchlist
- `POST /api/movies/watched` — Mark as watched
- `GET /api/movies/watchlist` — Get watchlist
- `GET /api/movies/watched` — Get watched movies
- `GET /api/movies/diary` — Diary with pagination and filters
- `PATCH /api/movies/:movieId/rating` — Set rating
- `PATCH /api/movies/:movieId/watched-date` — Set watched date
- `PUT /api/movies/:movieId/review` — Create/update review
- `DELETE /api/movies/:movieId/review` — Delete review
- `DELETE /api/movies/:movieId` — Remove movie

### Lists (authenticated)
- `POST /api/lists` — Create list
- `GET /api/lists` — Get user's lists
- `GET /api/lists/:listId` — Get list details
- `PATCH /api/lists/:listId` — Update list
- `DELETE /api/lists/:listId` — Delete list
- `POST /api/lists/:listId/movies` — Add movie to list
- `DELETE /api/lists/:listId/movies/:movieId` — Remove movie
- `PATCH /api/lists/:listId/reorder` — Reorder movies

### Users
- `GET /api/users/:username/profile` — Public profile
- `PATCH /api/users/profile` — Update bio (authenticated)
- `PUT /api/users/favorites` — Set favorites (authenticated)

### TMDB (proxied)
- `GET /api/tmdb/trending/movie/week`
- `GET /api/tmdb/movie/popular`
- `GET /api/tmdb/movie/top_rated`
- `GET /api/tmdb/search/movie?query=...`
- `GET /api/tmdb/movie/:id`

### Health
- `GET /api/health` — Returns `{ "status": "ok" }`

## Production Deployment

### 1. Database (Neon PostgreSQL)

Baseline the existing database so Prisma Migrate recognizes it:

```bash
cd backend
npx prisma migrate resolve --applied 0_init
```

For future schema changes, create migrations in development and deploy to production:

```bash
npm run migrate:deploy
```

### 2. Backend (Render, Railway, or any Node.js host)

Set all required environment variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon PostgreSQL connection string |
| `DIRECT_URL` | Direct (non-pooled) Neon connection string |
| `JWT_SECRET` | A strong random secret (32+ characters) |
| `TMDB_ACCESS_TOKEN` | Your TMDB API v3 Bearer token |
| `CORS_ORIGIN` | Your frontend URL (e.g., `https://cinelog.netlify.app`) |
| `NODE_ENV` | `production` |
| `PORT` | Set by hosting platform, or `5000` |

Build and start commands:

```bash
npm install
npx prisma generate
npm run migrate:deploy
npm start
```

The server validates all required env vars at startup and exits if any is missing. It handles `SIGTERM`/`SIGINT` for graceful shutdown.

### 3. Frontend (Netlify)

A `netlify.toml` is included with build command and SPA routing fallback configured.

Set the environment variable in Netlify:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | Your backend URL + `/api` (e.g., `https://cinelog-api.onrender.com/api`) |

The build command is `npm run build` and the publish directory is `dist`. All client-side routes are redirected to `index.html` via the `[[redirects]]` rule in `netlify.toml`.

## Author

Sai Lahari Bharatula
