# CineMax – React frontend

Migrated from the static HTML/JS site (originals kept untouched in `legacy/` for reference).

## Run
```bash
npm install
npm run dev          # http://localhost:5173 (backend must run on http://localhost:3000)
npm run test:poster  # verifies TMDB poster URL construction
```
Optional: copy `.env.example` to `.env` to change `VITE_API_BASE_URL`.
The backend must allow CORS from `http://localhost:5173` and accept `Authorization: Bearer <token>`.

## Page → endpoint map
| Page | Route | Endpoints |
|---|---|---|
| Home | `/` | GET /movies, GET /movies/top-rated, GET /recommendations (logged in) |
| Movies | `/movies?q=&genreId=` | GET /movies, GET /movies/search?title=, GET /movies/genre?genreId= |
| Movie Details | `/movies/:id` | GET /movies/:id, GET /ratings/movie/:movieId, POST /ratings, GET /reviews/movie/:movieId, POST /reviews, PUT /reviews/:reviewId, DELETE /reviews/:reviewId, GET /lists/:listType, POST /lists, DELETE /lists |
| Login | `/login` | POST /auth/login (then GET /users/profile) |
| Register | `/register` | POST /auth/register |
| Profile 🔒 | `/profile` | GET /users/profile, GET /lists/watchlist, GET /lists/favorites |
| Watchlist 🔒 | `/watchlist` | GET /lists/watchlist, DELETE /lists |
| Favorites 🔒 | `/favorites` | GET /lists/favorites, DELETE /lists |
| Recommendations 🔒 | `/recommendations` | GET /recommendations |

## Request-body assumptions (verify against backend)
- POST /auth/login `{ email, password }` → token read from `token`/`accessToken` (top level or in `data`)
- POST /auth/register `{ name, email, password, dateOfBirth }`
- POST /ratings `{ movieId, rating }` (1–5)
- POST /reviews `{ movieId, content, rating? }`; PUT /reviews/:id `{ content }`
- POST /lists and DELETE /lists `{ movieId, listType }` where listType is `watchlist` or `favorites`
If any field name differs, change it in the matching file in `src/services/`; nothing else needs to change.

## Remaining backend requirements
1. **Genre list** (e.g. GET /genres returning ids + names): needed to rebuild the genre chips/tiles; `/movies/genre` needs a genreId the UI has no way to discover.
2. **Server-side pagination** on GET /movies (`?page=&limit=`): it currently returns all ~45k rows; the UI paginates client-side.
3. **Movie genres, average rating, director and cast** in movie responses: the original design showed these; they’re hidden when absent.
4. **Similar movies** endpoint: the details-page section was removed until one exists.
5. **Update profile** (PUT /users/profile): the original “Edit profile” modal is omitted until it exists.
6. **User’s own ratings/reviews** (e.g. GET /ratings/me, GET /reviews/me) for profile stats and “My ratings/reviews”.
7. **Reviews should include the author name and UserID** so “edit/delete” shows only on the user’s own reviews.
