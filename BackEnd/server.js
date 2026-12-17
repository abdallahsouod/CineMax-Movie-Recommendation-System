const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import Routes
const movieRoutes = require('./routes/movieRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const listRoutes = require('./routes/listRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Main Route
app.get('/', (req, res) => {
    res.json({
        message: 'Movie Recommendation API is running!'
    });
});

// API Routes
app.use('/api/movies', movieRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/recommendations', recommendationRoutes);

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
