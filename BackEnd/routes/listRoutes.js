const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    addToList,
    getUserList,
    removeFromList
} = require('../controllers/listController');

// Add Movie
router.post('/', protect, addToList);

// Get Watchlist or Favorites
router.get('/:listType', protect, getUserList);

// Remove Movie
router.delete('/', protect, removeFromList);

module.exports = router;