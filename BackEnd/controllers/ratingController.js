const pool = require('../config/db');

// Add or Update Movie Rating
const addOrUpdateRating = async (req, res) => {
    try {
        const { movieId, ratingValue } = req.body;
        const userId = req.user.UserID;

        if (!movieId || ratingValue === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Movie ID and rating value are required'
            });
        }

        const rating = Number(ratingValue);

        if (!Number.isFinite(rating) || rating < 1 || rating > 10) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 10'
            });
        }

        // Check if movie exists
        const [movie] = await pool.query(
            'SELECT MovieID FROM movies WHERE MovieID = ?',
            [movieId]
        );

        if (movie.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Movie not found'
            });
        }

        // Insert or update rating
        await pool.query(
            `INSERT INTO ratings (MovieID, UserID, RatingValue)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
             RatingValue = VALUES(RatingValue),
             RatedAt = CURRENT_TIMESTAMP`,
            [movieId, userId, rating]
        );

        res.status(200).json({
            success: true,
            message: 'Rating submitted successfully'
        });

    } catch (error) {
        console.error('Rating Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to submit rating'
        });
    }
};
// Get Ratings Summary for a Movie
const getMovieRatings = async (req, res) => {
    try {
        const { movieId } = req.params;

        const [ratings] = await pool.query(
            `SELECT
                MovieID,
                TMDB_Avg_Rating,
                TMDB_Rating_Count,
                User_Avg_Rating,
                User_Rating_Count
             FROM movie_rating_summary
             WHERE MovieID = ?`,
            [movieId]
        );

        if (ratings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Rating summary not found for this movie'
            });
        }

        res.status(200).json({
            success: true,
            data: ratings[0]
        });

    } catch (error) {
        console.error('Get Movie Ratings Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch movie ratings'
        });
    }
};

// Get Current User Rating for a Movie
const getUserMovieRating = async (req, res) => {
    try {
        const { movieId } = req.params;
        const userId = req.user.UserID;

        const [ratings] = await pool.query(
            `SELECT RatingValue
             FROM ratings
             WHERE MovieID = ? AND UserID = ?`,
            [movieId, userId]
        );

        res.status(200).json({
            success: true,
            data: {
                ratingValue: ratings.length > 0
                    ? Number(ratings[0].RatingValue)
                    : null
            }
        });

    } catch (error) {
        console.error('Get User Rating Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch user rating'
        });
    }
};

module.exports = {
    addOrUpdateRating,
    getMovieRatings,
    getUserMovieRating
};