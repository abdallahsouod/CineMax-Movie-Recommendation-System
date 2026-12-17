// Builds a full TMDB image URL from the backend's Poster_URL without mutating the source value.
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

export function buildPosterUrl(posterPath) {
  if (posterPath === null || posterPath === undefined) return null;
  const p = String(posterPath).trim();
  if (!p || p === 'null' || p === 'undefined' || p === 'N/A') return null;
  if (/^https?:\/\//i.test(p)) return p;          // already complete – don't prefix twice
  if (p.startsWith('//')) return 'https:' + p;     // protocol-relative URL
  return TMDB_IMAGE_BASE + (p.startsWith('/') ? p : '/' + p);
}
