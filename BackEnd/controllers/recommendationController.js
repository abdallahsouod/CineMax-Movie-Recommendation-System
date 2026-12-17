const pool = require('../config/db');

// Get Movie Recommendations
const getRecommendations = async (req, res) => {
    try {
        const userId = req.user.UserID;

        const [movies] = await pool.query(
            `SELECT
                m.MovieID,
                m.Title,
                m.ReleaseDate,
                m.Poster_URL,
                COUNT(DISTINCT mg.GenreID) AS MatchCount,
                COALESCE(mrs.TMDB_Avg_Rating, 0) AS AverageRating
             FROM movies m
             JOIN movie_genres mg
                ON m.MovieID = mg.MovieID
             JOIN (
                SELECT DISTINCT mg2.GenreID
                FROM ratings r
                JOIN movie_genres mg2
                    ON r.MovieID = mg2.MovieID
                WHERE r.UserID = ?
                AND r.RatingValue >= 7
             ) preferred_genres
                ON mg.GenreID = preferred_genres.GenreID
             LEFT JOIN movie_rating_summary mrs
                ON m.MovieID = mrs.MovieID
             WHERE m.MovieID NOT IN (
                SELECT MovieID
                FROM ratings
                WHERE UserID = ?
             )
             GROUP BY
                m.MovieID,
                m.Title,
                m.ReleaseDate,
                m.Poster_URL,
                mrs.TMDB_Avg_Rating
             ORDER BY MatchCount DESC, AverageRating DESC
             LIMIT 20`,
            [userId, userId]
        );

        res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {
        console.error('Recommendation Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to get recommendations'
        });
    }
};

module.exports = {
    getRecommendations
};