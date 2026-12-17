const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    addOrUpdateRating,
    getMovieRatings,
    getUserMovieRating
} = require('../controllers/ratingController');

// Add or Update Rating
router.post('/', protect, addOrUpdateRating);

// Get Ratings Summary for a Movie
router.get('/movie/:movieId', getMovieRatings);

// Get Current User Rating
router.get('/movie/:movieId/my-rating', protect, getUserMovieRating);

module.exports = router;