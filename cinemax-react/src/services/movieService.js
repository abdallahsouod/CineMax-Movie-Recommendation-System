import { request, asArray, unwrap } from './api';
const q = encodeURIComponent;
export const movieService = {
  getAll: async () => { const j = await request('/movies'); return { items: asArray(j), count: j?.count }; },
  getById: async (id) => unwrap(await request(`/movies/${q(id)}`)),
  search: async (title) => asArray(await request(`/movies/search?title=${q(title)}`)),
  byGenre: async (genreId) => asArray(await request(`/movies/genre?genreId=${q(genreId)}`)),
  topRated: async () => asArray(await request('/movies/top-rated')),
};
