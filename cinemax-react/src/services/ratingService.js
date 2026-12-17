import { request, asArray, unwrap } from './api';

export const ratingService = {
    rate: async (movieId, rating) =>
        unwrap(
            await request('/ratings', {
                method: 'POST',
                auth: true,
                body: {
                    movieId,
                    ratingValue: rating * 2
                }
            })
        ),

    getForMovie: async (movieId) => {
        const j = await request(
            `/ratings/movie/${encodeURIComponent(movieId)}`
        );

        return {
            list: asArray(j),
            raw: unwrap(j)
        };
    },

    getMyRating: async (movieId) =>
        unwrap(
            await request(
                `/ratings/movie/${encodeURIComponent(movieId)}/my-rating`,
                {
                    auth: true
                }
            )
        )
};