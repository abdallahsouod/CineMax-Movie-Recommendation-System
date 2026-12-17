const express = require('express');
const router = express.Router();

const {
    getAllMovies,
    getMovieById,
    searchMovies,
    getMoviesByGenre,
    getTopRatedMovies
} = require('../controllers/movieController');

// Get all movies
router.get('/', getAllMovies);

// Search movies by title
router.get('/search', searchMovies);

// Filter movies by genre
router.get('/genre', getMoviesByGenre);

// Get top rated movies
router.get('/top-rated', getTopRatedMovies);

// Get movie by ID
router.get('/:id', getMovieById);

module.exports = router;