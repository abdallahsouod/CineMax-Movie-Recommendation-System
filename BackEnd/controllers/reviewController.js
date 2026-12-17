const pool = require('../config/db');

// Add a Movie Review
const addReview = async (req, res) => {
    try {
        const { movieId, reviewText } = req.body;
        const userId = req.user.UserID;

        if (!movieId || !reviewText || !reviewText.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Movie ID and review text are required'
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

        // Insert review
        await pool.query(
            `INSERT INTO reviews (MovieID, UserID, ReviewText)
             VALUES (?, ?, ?)`,
            [movieId, userId, reviewText.trim()]
        );

        res.status(201).json({
            success: true,
            message: 'Review added successfully'
        });

    } catch (error) {
        console.error('Review Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to add review'
        });
    }
};
// Get Reviews for a Movie
const getMovieReviews = async (req, res) => {
    try {
        const { movieId } = req.params;

        const [reviews] = await pool.query(
            `SELECT
                r.ReviewID,
                r.ReviewText,
                r.ReviewAt,
                u.UserID,
                u.Name
             FROM reviews r
             JOIN users u ON r.UserID = u.UserID
             WHERE r.MovieID = ?
             ORDER BY r.ReviewAt DESC`,
            [movieId]
        );

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });

    } catch (error) {
        console.error('Get Reviews Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch reviews'
        });
    }
};
// Update Review
const updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { reviewText } = req.body;
        const userId = req.user.UserID;

        if (!reviewText || !reviewText.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Review text is required'
            });
        }

        const [result] = await pool.query(
            `UPDATE reviews
             SET ReviewText = ?
             WHERE ReviewID = ? AND UserID = ?`,
            [reviewText.trim(), reviewId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Review not found or you are not allowed to edit it'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Review updated successfully'
        });

    } catch (error) {
        console.error('Update Review Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to update review'
        });
    }
};
// Delete Review
const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const userId = req.user.UserID;

        const [result] = await pool.query(
            `DELETE FROM reviews
             WHERE ReviewID = ? AND UserID = ?`,
            [reviewId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Review not found or you are not allowed to delete it'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully'
        });

    } catch (error) {
        console.error('Delete Review Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to delete review'
        });
    }
};

module.exports = {
    addReview,
    getMovieReviews,
    updateReview,
    deleteReview
};