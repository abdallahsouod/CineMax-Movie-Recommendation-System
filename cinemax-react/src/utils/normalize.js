// Map backend PascalCase fields to view fields. Original objects are never mutated.
const pick = (o, ...keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]; return null; };

const LANGS = { en: 'English', fr: 'French', es: 'Spanish', de: 'German', it: 'Italian', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', hi: 'Hindi', ar: 'Arabic', ru: 'Russian', pt: 'Portuguese' };

export function formatDuration(min) {
  const n = Number(min); if (!n || Number.isNaN(n)) return null;
  return `${Math.floor(n / 60)}h ${n % 60}m`;
}

export function normalizeMovie(raw) {
  if (!raw) return null;
  const m = raw.movie || raw.Movie || raw; // list/recommendation rows may nest the movie
  const date = pick(m, 'ReleaseDate', 'releaseDate', 'release_date');
  const year = date ? new Date(date).getUTCFullYear() : null;
  const rating = pick(m, 'AverageRating', 'avgRating', 'Rating', 'VoteAverage', 'vote_average', 'rating');
  const genres = pick(m, 'Genres', 'genres');
  const lang = pick(m, 'Language', 'language');
  const actors = pick(m, 'Actors', 'actors');
  const actorCount = pick(m, 'ActorCount', 'actorCount');
  return {
    id: pick(m, 'MovieID', 'movieId', 'MovieId', 'id'),
    title: pick(m, 'Title', 'title') || 'Untitled',
    description: pick(m, 'Description', 'Overview', 'description'),
    year: Number.isFinite(year) ? year : null,
    releaseDate: date,
    duration: pick(m, 'Duration', 'duration', 'Runtime'),
    posterPath: pick(m, 'Poster_URL', 'PosterURL', 'poster_url', 'poster_path'),
    language: lang ? (LANGS[lang] || lang) : null,
    country: pick(m, 'Country', 'country'),
    rating: rating !== null && !Number.isNaN(Number(rating)) ? Number(rating) : null,
    genres: Array.isArray(genres) ? genres.map((g) => (typeof g === 'string' ? g : g.Name || g.name)).filter(Boolean)
      : typeof genres === 'string' ? genres.split(',').map((s) => s.trim()) : [],
    match: pick(raw, 'Score', 'score', 'MatchScore', 'match'),
    actors: Array.isArray(actors) ? actors : [],
    actorCount: actorCount ?? (Array.isArray(actors) ? actors.length : 0),
  };
}

export function normalizeReview(r) {
  return {
    id: pick(r, 'ReviewID', 'reviewId', 'id'),
    userId: pick(r, 'UserID', 'userId'),
    author: pick(r, 'Username', 'UserName', 'Name', 'FullName', 'username', 'name') || 'User',
    text: pick(r, 'Content', 'ReviewText', 'Comment', 'Text', 'content', 'reviewText') || '',
    rating: Number(pick(r, 'Rating', 'rating')) || 0,
    date: pick(r, 'CreatedAt', 'ReviewDate', 'createdAt'),
  };
}

export function summarizeRatings(list, raw) {
  const avg = pick(raw, 'average', 'avgRating', 'AverageRating');
  const count = pick(raw, 'count', 'total', 'TotalRatings');
  if (avg !== null) return { avg: Number(avg), count: Number(count) || list.length };
  const vals = list.map((r) => Number(pick(r, 'Rating', 'rating', 'Score'))).filter((n) => n > 0);
  return { avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, count: vals.length };
}

export function decodeJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
}
