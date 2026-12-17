const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register User
const register = async (req, res) => {
    try {
        const { Name, Email, Password, DOB } = req.body;

        if (!Name || !Email || !Password) {
            return res.status(400).json({
                success: false,
                message: 'Name, Email and Password are required'
            });
        }

        const [existingUser] = await pool.query(
            'SELECT UserID FROM users WHERE Email = ?',
            [Email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        const PasswordHash = await bcrypt.hash(Password, 10);

        await pool.query(
            `INSERT INTO users (Name, Email, PasswordHash, DOB)
             VALUES (?, ?, ?, ?)`,
            [Name, Email, PasswordHash, DOB || null]
        );

        res.status(201).json({
            success: true,
            message: 'Account created successfully'
        });

    } catch (error) {
        console.error('Registration Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
};
// Login User
const login = async (req, res) => {
    try {
        const { Email, Password } = req.body;

        if (!Email || !Password) {
            return res.status(400).json({
                success: false,
                message: 'Email and Password are required'
            });
        }

        const [users] = await pool.query(
            'SELECT * FROM users WHERE Email = ?',
            [Email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(
            Password,
            user.PasswordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                UserID: user.UserID,
                Email: user.Email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                UserID: user.UserID,
                Name: user.Name,
                Email: user.Email
            }
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};
module.exports = {
    register,
    login
};