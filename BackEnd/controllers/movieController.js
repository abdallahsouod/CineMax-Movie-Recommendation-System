const pool = require('../config/db');

// Get all movies
const getAllMovies = async (req, res) => {
    try {
        const [movies] = await pool.query(`
            SELECT
                MovieID,
                Title,
                Description,
                ReleaseDate,
                Duration,
                Poster_URL,
                Language,
                Country
            FROM movies
            ORDER BY ReleaseDate DESC
        `);

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error('Error fetching movies:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch movies'
        });
    }
};

// Get movie by ID with actors
const getMovieById = async (req, res) => {
    try {
        const { id } = req.params;

        // Get movie details
        const [movies] = await pool.query(
            'SELECT * FROM movies WHERE MovieID = ?',
            [id]
        );

        if (movies.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Movie not found'
            });
        }

        // Get movie actors
        const [actors] = await pool.query(
            `SELECT
                a.ActorID,
                a.Name,
                a.DOB,
                a.Nationality
             FROM movie_actors ma
             JOIN actors a
                ON ma.ActorID = a.ActorID
             WHERE ma.MovieID = ?
             ORDER BY a.Name`,
            [id]
        );

        res.status(200).json({
            success: true,
            data: {
                ...movies[0],
                Actors: actors,
                ActorCount: actors.length
            }
        });

    } catch (error) {
        console.error('Error fetching movie:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch movie'
        });
    }
};

// Search movies by title
const searchMovies = async (req, res) => {
    try {
        const { title } = req.query;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a movie title'
            });
        }

        const [movies] = await pool.query(
            `SELECT MovieID, Title, ReleaseDate, Poster_URL
             FROM movies
             WHERE Title LIKE ?
             LIMIT 20`,
            [`%${title}%`]
        );

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error('Error searching movies:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to search movies'
        });
    }
};
// Get movies by genre ID
const getMoviesByGenre = async (req, res) => {
    try {
        const { genreId } = req.query;

        if (!genreId || !Number.isInteger(Number(genreId))) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid genre ID'
            });
        }

        const [movies] = await pool.query(
            `SELECT
                m.MovieID,
                m.Title,
                m.ReleaseDate,
                m.Poster_URL
             FROM movies m
             JOIN movie_genres mg
                ON m.MovieID = mg.MovieID
             WHERE mg.GenreID = ?`,
            [Number(genreId)]
        );

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error('Error filtering movies:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to filter movies'
        });
    }
};
// Get top rated movies
const getTopRatedMovies = async (req, res) => {
    try {
        const [movies] = await pool.query(`
            SELECT
                m.MovieID,
                m.Title,
                m.Poster_URL,
                m.ReleaseDate,
                mrs.TMDB_Avg_Rating,
                mrs.TMDB_Rating_Count
            FROM movies m
            JOIN movie_rating_summary mrs
                ON m.MovieID = mrs.MovieID
            ORDER BY mrs.TMDB_Avg_Rating DESC
            LIMIT 20
        `);

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error('Error fetching top rated movies:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch top rated movies'
        });
    }
};

module.exports = {
    getAllMovies,
    getMovieById,
    searchMovies,
    getMoviesByGenre,
    getTopRatedMovies
};