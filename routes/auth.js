const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = new User({ username, password });
    await user.save();
    res.json({ message: 'User registered successfully!' });
  } catch (err) {
    res.status(400).json({ error: 'User registration failed', details: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    req.session.userId = user._id; // lưu session

    res.cookie('sid', req.sessionID, {
      httpOnly: true,
      secure: false,            // đổi true nếu chạy HTTPS
      maxAge: 1000 * 60 * 60,   // 1 giờ
    });
    
    res.json({ message: 'Login successful!' });
  } catch (err) {
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.clearCookie('sid');
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// Check session
router.get('/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  const user = await User.findById(req.session.userId);
  res.json({ user });
});

module.exports = router;
