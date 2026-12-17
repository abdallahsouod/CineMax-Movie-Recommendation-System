const pool = require('../config/db');

// Add Movie to Watchlist or Favorites
const addToList = async (req, res) => {
    try {
        const { movieId, listType } = req.body;
        const userId = req.user.UserID;

        if (!movieId || !listType) {
            return res.status(400).json({
                success: false,
                message: 'Movie ID and list type are required'
            });
        }

        const allowedTypes = ['watchlist', 'favorites'];

        if (!allowedTypes.includes(listType)) {
            return res.status(400).json({
                success: false,
                message: 'List type must be watchlist or favorites'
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

        // Add movie to list
        await pool.query(
            `INSERT IGNORE INTO user_movie_lists
             (UserID, MovieID, ListType)
             VALUES (?, ?, ?)`,
            [userId, movieId, listType]
        );

        res.status(201).json({
            success: true,
            message: 'Movie added to list successfully'
        });

    } catch (error) {
        console.error('List Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to add movie to list'
        });
    }
};
// Get User Movies from a Specific List
const getUserList = async (req, res) => {
    try {
        const userId = req.user.UserID;
        const { listType } = req.params;

        const allowedTypes = ['watchlist', 'favorites'];

        if (!allowedTypes.includes(listType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid list type'
            });
        }

        const [movies] = await pool.query(
            `SELECT
                m.MovieID,
                m.Title,
                m.ReleaseDate,
                m.Poster_URL
             FROM user_movie_lists ul
             JOIN movies m ON ul.MovieID = m.MovieID
             WHERE ul.UserID = ? AND ul.ListType = ?
             ORDER BY ul.Added_At DESC`,
            [userId, listType]
        );

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error('Get List Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch list'
        });
    }
};
// Remove Movie from Watchlist or Favorites
const removeFromList = async (req, res) => {
    try {
        const userId = req.user.UserID;
        const { movieId, listType } = req.body;

        const allowedTypes = ['watchlist', 'favorites'];

        if (!movieId || !listType || !allowedTypes.includes(listType)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Movie ID and list type are required'
            });
        }

        const [result] = await pool.query(
            `DELETE FROM user_movie_lists
             WHERE UserID = ? AND MovieID = ? AND ListType = ?`,
            [userId, movieId, listType]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Movie not found in this list'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Movie removed from list successfully'
        });

    } catch (error) {
        console.error('Remove List Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to remove movie from list'
        });
    }
};
module.exports = {
    addToList,
    getUserList,
    removeFromList
};