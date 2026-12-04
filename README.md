# CookIT API (`cookit_be`)

REST API for **CookIT**, a Flutter recipe-discovery and meal-organization app. It provides
authentication, a recipe catalogue, favorites, a pantry, a weekly meal planner and a shopping
list, all scoped to the signed-in user.

- **Runtime:** Node.js (>= 18) + Express 4 (CommonJS)
- **Database:** PostgreSQL on [Neon](https://neon.tech) via Prisma 6
- **Images:** Cloudinary (avatar uploads through `multer` memory storage)
- **Auth:** JWT (`jsonwebtoken`) + `bcryptjs`
- **Validation:** `express-validator`
- **Tests:** Postman collection driven by `newman`

---

## 1. Project status

The API is being built in ordered steps. Each step is only closed once the Postman suite is
green (`npm run test:api`) and committed.

| Step | Scope | Status |
| ---- | ----- | ------ |
| 0 | Scaffold, dependencies, env template | done |
| 1 | Express app, health routes, error handler, Postman base | done |
| 2 | Prisma schema for all models + database migration | done |
| 3 | Auth (register / login) | done |
| 4 | Auth middleware + profile | done |
| 5 | Avatar upload (Cloudinary) | done |
| 6 | Recipes (CRUD, filters, pagination) + seed data | done |
| 7 | Favorites | done |
| 8 | Pantry | done |
| 9 | Meal planner | done |
| 10 | Shopping list | done |
| 11 | Hardening (rate limit, validation, security review) | done |
| 12 | Deployment | pending |
| 13 | Documentation and handover | pending |

So today the server exposes health, register/login, the profile endpoints, avatar uploads, the
recipe catalogue, favorites, the pantry, the weekly meal planner and the shopping list, all
hardened with rate limiting, validation and security headers. The next step is deployment.

---

## 2. Requirements

- Node.js **18 or newer** (`node -v`)
- npm 9+ (`npm -v`)
- A PostgreSQL database — Neon's free tier is enough
- A Cloudinary account (free tier) for avatar uploads
- Optional: Postman desktop app if you prefer a GUI over `newman`

---

## 3. Quick start

```bash
# 1. install dependencies
npm install

# 2. create your local env file from the template and fill it in (see section 4)
cp .env.example .env

# 3. generate the Prisma client and create the tables
npx prisma generate
npx prisma migrate dev --name init

# 4. run the API (nodemon, reloads on change)
npm run dev
```

The server listens on `http://localhost:3000` and logs requests in development. Sanity check:

```bash
curl -i http://localhost:3000/api/health        # 200 {"status":"ok"}
curl -i http://localhost:3000/api/health/db     # 200 {"db":"connected"} once the DB is reachable
curl -i http://localhost:3000/api/does-not-exist # 404 JSON { "message": ... }
```

Production-style start (no nodemon, no request logger):

```bash
npm start
```

---

## 4. Configuration

All configuration is read from environment variables. `.env` is **git-ignored**; only the
variable *names* live in `.env.example`. Never commit real values.

```bash
cp .env.example .env
```

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `NODE_ENV` | no | `development` (default) or `production`. In production every secret below is validated at boot. |
| `PORT` | no | HTTP port, default `3000`. |
| `DATABASE_URL` | yes | Neon **pooled** connection string (host contains `-pooler`). Used by the app at runtime. |
| `DIRECT_URL` | yes | Neon **direct** (non-pooled) connection string. Used by `prisma migrate` / introspection. |
| `JWT_SECRET` | yes | Long random string used to sign access tokens. |
| `JWT_EXPIRES_IN` | no | Token lifetime, default `7d`. |
| `CLOUDINARY_CLOUD_NAME` | yes | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | yes | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | yes | Cloudinary API secret. |
| `CLOUDINARY_FOLDER` | no | Upload folder, default `cookit`. |
| `CORS_ORIGIN` | no | `*` (default) or a comma-separated list of allowed origins, e.g. `http://localhost:8080,https://cookit.app`. |

### 4.1 Database (Neon)

1. Create a project at [console.neon.tech](https://console.neon.tech) and open its **Dashboard → Connect**.
2. Copy the connection string twice:
   - the **pooled** string (host looks like `ep-xxx-pooler.region.aws.neon.tech`) → `DATABASE_URL`
   - the **direct** string (same host without `-pooler`) → `DIRECT_URL`
3. Keep `?sslmode=require` in both. If your password contains special characters, URL-encode them.
4. Apply the schema:

```bash
npx prisma generate
npx prisma migrate dev --name init   # local/dev: creates and applies a migration
npx prisma migrate deploy            # CI/hosting: applies existing migrations only
```

`prisma migrate` needs `DIRECT_URL`, which is why Neon requires both strings: the pooler
cannot run DDL reliably.

### 4.2 Auth secret

Generate a strong secret instead of inventing one:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the output as `JWT_SECRET`. Rotating it invalidates all existing tokens (users must log in
again) — never reuse a secret across environments.

### 4.3 Cloudinary

1. Sign up at [cloudinary.com](https://cloudinary.com) and open **Dashboard → Product Environment Credentials**.
2. Copy *Cloud name*, *API Key* and *API Secret* into `CLOUDINARY_*`.
3. Keep the API secret server-side only; it is never returned by the API.

### 4.4 VSCode / editor note

Files under `logs/`, `node_modules/` and `.env*` (except `.env.example`) are ignored by git. If
you edit the schema, re-run `npx prisma generate` so the client types match.

---

## 5. API conventions

- **Base URL:** `http://localhost:3000/api` locally.
- **Auth:** `Authorization: Bearer <token>` for every protected route. Tokens come from the
  login endpoint.
- **Success bodies:** a JSON object, or an array for collections.
- **Paginated collections:** `{ "data": [...], "page": 1, "limit": 10, "total": 42, "totalPages": 5 }`.
- **Errors:** `{ "message": "..." }`, plus `{ "errors": [...] }` for validation failures.
- **Status codes:** `200` read/update, `201` create, `204` delete, `400` bad input, `401`
  missing/invalid token, `403` forbidden, `404` not found, `409` conflict (duplicate email or
  favorite), `413` payload too large.
- Passwords are hashed with bcrypt and `passwordHash` is **never** included in any response.

### Implemented endpoints

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |
| `GET` | `/api/health` | no | Liveness check → `200 { "status": "ok" }` |
| `GET` | `/api/health/db` | no | Database probe → `200 { "db": "connected" }` or `503 { "db": "disconnected" }` |
| `POST` | `/api/auth/register` | no | Create an account → `201 { "user": { ... } }`, `409` if the email exists |
| `POST` | `/api/auth/login` | no | `200 { "token": "...", "user": { ... } }`, `401` for any bad credential |
| `GET` | `/api/auth/me` | yes | Current user → `200 { "user": { ... } }` |
| `PUT` | `/api/auth/me` | yes | Update `name` and/or `email` → `200 { "user": { ... } }` |
| `PUT` | `/api/auth/avatar` | yes | Upload/replace the avatar (`multipart/form-data`, field `avatar`, JPEG/PNG/WebP ≤ 2 MB) → `200 { "user": { ... }, "avatarUrl": "https://..." }`; `400` wrong type, `413` too large |
| `GET` | `/api/recipes` | no | Paginated list → `200 { data, page, limit, total, totalPages }`. Filters: `q` (title/description), `category`, `maxPrepTime`; `page` (default 1), `limit` (default 10, max 50) |
| `GET` | `/api/recipes/:id` | no | Recipe with its ingredients → `200 { "recipe": { ... } }`, `400` non-numeric id, `404` unknown id |
| `POST` | `/api/recipes` | yes | Create a recipe → `201 { "recipe": { ... } }`, `400` validation errors |
| `PUT` | `/api/recipes/:id` | yes | Update fields (`ingredients` replaces the whole list) → `200 { "recipe": { ... } }`, `404` unknown id |
| `DELETE` | `/api/recipes/:id` | yes | Remove a recipe → `204`, `404` unknown id |
| `GET` | `/api/favorites` | yes | The signed-in user's favorite recipes, newest first → `200 { data, page, limit, total, totalPages }`; each row is a recipe plus `favoriteId` and `favoritedAt`. `page` (default 1), `limit` (default 10, max 50) |
| `POST` | `/api/favorites/:recipeId` | yes | Add a favorite → `201 { "favorite": { id, recipeId, createdAt } }`, `404` unknown recipe, `409` already favorited, `400` non-numeric id |
| `DELETE` | `/api/favorites/:recipeId` | yes | Remove a favorite → `204`, `404` when it is not in the user's favorites |
| `GET` | `/api/pantry` | yes | The signed-in user's pantry, newest first → `200 { data, page, limit, total, totalPages }`. Filters: `q` (name); `page` (default 1), `limit` (default 10, max 50) |
| `POST` | `/api/pantry` | yes | Add an item (`name`, `quantity` > 0, `unit`) → `201 { "item": { ... } }`, `400` validation errors |
| `PUT` | `/api/pantry/:id` | yes | Update `name` / `quantity` / `unit` → `200 { "item": { ... } }`, `400` empty body, `404` unknown or foreign id |
| `DELETE` | `/api/pantry/:id` | yes | Remove an item → `204`, `404` unknown or foreign id |
| `GET` | `/api/meal-plans` | yes | The signed-in user's planner, grouped by date then meal type → `200 { data, page, limit, total, totalPages }`; each row is `{ id, date (YYYY-MM-DD), mealType, recipe }`. Filters: `start` / `end` (inclusive `YYYY-MM-DD` dates); `page` (default 1), `limit` (default 10, max 50) |
| `POST` | `/api/meal-plans` | yes | Plan a meal (`recipeId`, `date` as `YYYY-MM-DD`, `mealType` = `BREAKFAST`/`LUNCH`/`DINNER`/`SNACK`, case-insensitive) → `201 { "mealPlan": { ... } }`, `400` validation errors, `404` unknown recipe, `409` slot already planned |
| `PUT` | `/api/meal-plans/:id` | yes | Move or swap a planned meal (`recipeId` / `date` / `mealType`) → `200 { "mealPlan": { ... } }`, `400` empty body, `404` unknown entry or recipe, `409` slot already planned |
| `DELETE` | `/api/meal-plans/:id` | yes | Remove a planned meal → `204`, `404` unknown or foreign id |

One entry per user, day and meal type is enforced by a unique index, so two dinners on the same
date answer `409` instead of silently stacking.

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |
| `GET` | `/api/shopping` | yes | The signed-in user's shopping list, unchecked items first then newest → `200 { data, page, limit, total, totalPages }`; each row is `{ id, name, quantity, unit, checked }`. Filters: `q` (name), `checked` (`true`/`false`); `page` (default 1), `limit` (default 10, max 50) |
| `POST` | `/api/shopping` | yes | Add an item (`name`, `quantity` > 0, optional `unit`, optional `checked`) → `201 { "item": { ... } }`, `400` validation errors |
| `PUT` | `/api/shopping/:id` | yes | Update `name` / `quantity` / `unit` (send `null` to clear) / `checked` → `200 { "item": { ... } }`, `400` empty body, `404` unknown or foreign id |
| `DELETE` | `/api/shopping/:id` | yes | Remove an item → `204`, `404` unknown or foreign id |

---

## 6. Testing the app

There are two ways to exercise the API: the **Postman** app (clickable, good for exploring) and
**newman** (the same collection from the terminal, used as the acceptance gate).

### 6.1 Files

```
postman/
  CookIT-API.postman_collection.json   # every request + assertions
  local.postman_environment.json       # baseUrl http://localhost:3000/api
  prod.postman_environment.json        # baseUrl = deployed host (fill in after deploy)
  fixtures/                            # uploads used by the avatar tests
```

### 6.2 In the Postman app

1. **File → Import** and select the collection *and* `postman/local.postman_environment.json`.
2. Pick the **CookIT Local** environment in the top-right selector.
3. Start the API first (`npm run dev`); otherwise every request fails with *ECONNREFUSED*.
4. Run a single request, a folder, or the whole collection with **Run collection**.

The collection needs no manual setup between runs:

- Requests inherit a collection-level Bearer token of `{{token}}`; public routes (register,
  login, health) override it with *No Auth*.
- Login/register scripts save `token`, `token2`, `userId`, `userId2` automatically.
- Test emails use `user_{{$timestamp}}@test.com`, so repeated runs never collide on the unique
  email constraint.
- Requests that create data save `recipeId`, `favoriteId`, `favRecipeId`, `pantryId`,
  `mealPlanId`, `shoppingId`, `shoppingCheckedId`, `avatarUrl` for the requests that follow.

### 6.3 From the terminal (newman)

Install once (already a dev dependency):

```bash
npm install
```

Run the suite against your local server:

```bash
# terminal 1 - keep the API running
npm run dev

# terminal 2 - run the whole collection against the local environment
npm run test:api
```

Equivalent explicit command (handy when you want options):

```bash
npx newman run postman/CookIT-API.postman_collection.json \
  -e postman/local.postman_environment.json
```

Useful variations:

```bash
# only one folder, with a machine-readable report
npx newman run postman/CookIT-API.postman_collection.json \
  -e postman/local.postman_environment.json \
  --folder "00 - Health" \
  --reporters cli,json --reporter-json-export postman/results.json

# stop on the first failure (good when fixing a regression)
npx newman run postman/CookIT-API.postman_collection.json \
  -e postman/local.postman_environment.json --bail

# against the deployed API: set baseUrl in prod.postman_environment.json first
npm run test:api:prod
```

`newman` exits with a non-zero status when any assertion fails, so `npm run test:api` can be used
directly in CI or a pre-push hook.

### 6.4 What the assertions check

Every request in the collection asserts, at minimum:

- the expected HTTP status code;
- `Content-Type` is JSON (for JSON responses);
- the response takes less than 5000 ms (allowing for occasional hosted-database latency);
- the response body shape (fields and types) is what the endpoint promises;
- `passwordHash` never appears anywhere in a response body (collection-level test);
- negative cases: missing/invalid token → `401`, malformed id → `400`, validation errors → `400`
  with an `errors` array, unknown id → `404`, duplicate resource → `409`;
- ownership isolation: data created by user 2 is invisible/unreachable to user 1 (`403`/`404`).

### 6.5 Upload fixtures

Avatar tests need real files:

| File | Purpose |
| ---- | ------- |
| `postman/fixtures/avatar.jpg` | valid JPEG, expected `200` |
| `postman/fixtures/doc.pdf` | wrong MIME type, expected `400` |
| `postman/fixtures/big.jpg` | > 2 MB, expected `413` (generated, git-ignored) |

Generate the oversized file (and the other fixtures if missing) with:

```bash
npm run gen:fixtures
```

The script builds all three files with no dependencies: `avatar.jpg` is a real 16×16 baseline
JPEG written byte-by-byte, `doc.pdf` a minimal PDF, and `big.jpg` the same JPEG padded past 2 MB
(git-ignored because of its size). `avatar.jpg` and `doc.pdf` are committed, and re-running the
command regenerates all of them deterministically.

### 6.6 Manual smoke test

```bash
# register
curl -s -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test User","email":"test@example.com","password":"Secret123!"}'
```

When writing requests by hand, use a fresh email each time (the unique constraint answers `409`
otherwise). The Postman collection does this for you with `user_{{$timestamp}}@test.com`.

---

## 7. Deployment (Render / Railway)

The app is a plain Node process plus a hosted PostgreSQL database, so either platform works.

1. Push the repository to GitHub.
2. Create a **Web Service** from the repo.
   - Build command: `npm install && npx prisma generate`
   - Start command: `npx prisma migrate deploy && npm start`
   - Health check path: `/api/health`
3. Add every variable from section 4 as a platform environment variable (`NODE_ENV=production`,
   `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, the `CLOUDINARY_*` values and `CORS_ORIGIN`).
   Do **not** upload `.env`.
4. Deploy, then verify:

```bash
curl -i https://<your-service>.onrender.com/api/health
curl -i https://<your-service>.onrender.com/api/health/db
```

5. Put the public URL into `postman/prod.postman_environment.json` (`baseUrl` becomes
   `https://<your-service>/api`) and run `npm run test:api:prod`.

In `NODE_ENV=production` the server refuses to boot if a required secret is missing, which is
the fastest way to catch a forgotten environment variable.

---

## 8. Project structure

```
src/
  app.js                    # express app: security, CORS, body limits, routes, 404, errors
  server.js                 # listener + graceful shutdown
  config/
    env.js                  # env loading/parsing + production config assertion
    prisma.js               # Prisma client singleton
  controllers/              # request handlers (talk to Prisma, return JSON)
  middleware/
    asyncHandler.js         # wraps async handlers, forwards rejections
    notFound.js             # JSON 404
    errorHandler.js         # global error handler (Prisma/multer/body-parser mapping)
  routes/
    index.js                # /api router, mounts every feature router
    health.routes.js
prisma/
  schema.prisma             # models, enums, cascades, indexes
postman/                    # collection, environments, fixtures
```

Request flow: `routes → middleware (auth/validation) → controller → Prisma`. Controllers never
catch errors themselves; they throw and the global handler shapes the response. Every protected
query filters by the `userId` taken from the verified JWT, never from the request body.

---

## 9. npm scripts

| Script | What it does |
| ------ | ------------ |
| `npm run dev` | start with nodemon (reload on change) |
| `npm start` | start the server once |
| `npm run test:api` | run the Postman collection with `newman` against `localhost` |
| `npm run test:api:prod` | same collection against the deployed API |
| `npm run prisma:generate` | regenerate the Prisma client |
| `npm run prisma:migrate` | `prisma migrate dev` (create/apply a migration) |
| `npm run prisma:deploy` | `prisma migrate deploy` (apply only, for hosting) |
| `npm run prisma:studio` | open Prisma Studio to browse the data |
| `npm run seed` | insert the 10 demo recipes (idempotent, matched by title) |
| `npm run gen:fixtures` | generate the Postman upload fixtures |

---

## 10. Troubleshooting

| Symptom | Cause / fix |
| ------- | ----------- |
| `Error code: P1012 ... Environment variable not found: DIRECT_URL` | `.env` is missing or incomplete. Copy `.env.example` to `.env` and fill in every value in section 4. |
| `Error code: P1001 Can't reach database server` | Wrong `DATABASE_URL`, paused Neon project (free tier idles), or missing `?sslmode=require`. |
| `prisma migrate` hangs or fails on the pooler | Migrations must use `DIRECT_URL`; the runtime keeps using pooled `DATABASE_URL`. |
| `ECONNREFUSED 127.0.0.1:3000` in newman | The server is not running, or `baseUrl` points at another port. |
| `409` on register during tests | Duplicate email — the suite generates unique emails automatically; a hand-written request must use a fresh one. |
| `413` on profile picture | Image above the size limit (2 MB) or body limit; resize, or raise the limit in the multer config. |
| CORS error from the Flutter web build | Add the app origin to `CORS_ORIGIN` (comma-separated) and restart the server. |
| `401` on a protected request | Missing/expired token, or `JWT_SECRET` changed since the token was issued — log in again. |
| `The table ... does not exist` | `npx prisma migrate deploy` was never run against that database. |

---

## 11. Security notes

- Passwords are hashed with bcrypt (10+ rounds) and never returned.
- Login answers with the same error whether the email or the password was wrong.
- Protected queries are filtered by the authenticated `userId`; ids from other users resolve to
  `404`/`403`.
- Errors return a generic message in production; stack traces stay in the server log.
- Hardened headers (`helmet`) and request/body size limits are enabled; authentication endpoints
  are rate limited to 10 requests per 15 minutes per IP and the whole API to 1000 per 15 minutes.
- Secrets live only in `.env` (git-ignored) or the hosting provider's environment variables.

---

## License

MIT — university mini-project.
