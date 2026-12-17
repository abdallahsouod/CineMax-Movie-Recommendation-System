const express = require('express');
const router = express.Router();

const pool = require('../config/db');
const protect = require('../middleware/authMiddleware');

router.get('/profile', protect, async (req, res) => {
    try {
        const userId = req.user.UserID;

        const [ratings] = await pool.query(
            'SELECT COUNT(*) AS RatingsCount FROM ratings WHERE UserID = ?',
            [userId]
        );

        const [reviews] = await pool.query(
            'SELECT COUNT(*) AS ReviewsCount FROM reviews WHERE UserID = ?',
            [userId]
        );

        res.status(200).json({
            success: true,
            message: 'User profile accessed successfully',
            user: {
                ...req.user,
                RatingsCount: Number(ratings[0].RatingsCount),
                ReviewsCount: Number(reviews[0].ReviewsCount)
            }
        });

    } catch (error) {
        console.error('Get Profile Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch user profile'
        });
    }
});

module.exports = router;