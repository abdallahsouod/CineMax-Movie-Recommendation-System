import { request, asArray, unwrap } from './api';

export const reviewService = {
  getForMovie: async (movieId) =>
    asArray(await request(`/reviews/movie/${encodeURIComponent(movieId)}`)),

  create: async (movieId, content, rating) =>
    unwrap(
      await request('/reviews', {
        method: 'POST',
        auth: true,
        body: {
          movieId,
          reviewText: content,
          ...(rating ? { rating } : {})
        }
      })
    ),

  update: async (reviewId, content) =>
    unwrap(
      await request(`/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'PUT',
        auth: true,
        body: { reviewText: content }
      })
    ),

  remove: async (reviewId) =>
    request(`/reviews/${encodeURIComponent(reviewId)}`, {
      method: 'DELETE',
      auth: true
    }),
};
