import { request, asArray } from './api';
// listType: 'watchlist' | 'favorites'
export const listService = {
  get: async (listType) => asArray(await request(`/lists/${encodeURIComponent(listType)}`, { auth: true })),
  add: (movieId, listType) => request('/lists', { method: 'POST', auth: true, body: { movieId, listType } }),
  remove: (movieId, listType) => request('/lists', { method: 'DELETE', auth: true, body: { movieId, listType } }),
};
