const express = require('express');
const router  = express.Router();
const User    = require('../models/User');
const jwt     = require('jsonwebtoken');
const { protect } = require('../middleware/auth');

// ─── Helpers ──────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });

const userPayload = (user, token) => ({
  _id:   user._id,
  name:  user.name,
  email: user.email,
  token,
});

// ─── Register ─────────────────────────────────────────────────
// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Input validation
    if (!name || !name.trim())         return res.status(400).json({ message: 'Name is required' });
    if (!email || !email.trim())       return res.status(400).json({ message: 'Email is required' });
    if (!password || password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim()))
      return res.status(400).json({ message: 'Please enter a valid email address' });

    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) return res.status(400).json({ message: 'An account with this email already exists' });

    const user = await User.create({
      name:     name.trim(),
      email:    email.toLowerCase().trim(),
      password,
    });

    res.status(201).json(userPayload(user, generateToken(user._id)));
  } catch (error) {
    next(error);
  }
});

// ─── Login ────────────────────────────────────────────────────
// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim()) return res.status(400).json({ message: 'Email is required' });
    if (!password)               return res.status(400).json({ message: 'Password is required' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json(userPayload(user, generateToken(user._id)));
  } catch (error) {
    next(error);
  }
});

// ─── Get Current User Profile ─────────────────────────────────
// GET /api/auth/me  (requires JWT)
router.get('/me', protect, async (req, res) => {
  res.json({
    _id:   req.user._id,
    name:  req.user.name,
    email: req.user.email,
  });
});

module.exports = router;
