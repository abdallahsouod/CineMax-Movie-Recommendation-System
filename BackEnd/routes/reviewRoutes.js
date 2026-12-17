const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    addReview,
    getMovieReviews,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');

// Add Review
router.post('/', protect, addReview);

// Get Reviews for a Movie
router.get('/movie/:movieId', getMovieReviews);

// Update Review
router.put('/:reviewId', protect, updateReview);

// Delete Review
router.delete('/:reviewId', protect, deleteReview);

module.exports = router;