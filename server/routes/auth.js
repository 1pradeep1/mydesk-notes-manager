const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Note = require('../models/Note');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (id, remember) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: remember ? '30d' : '1d' });

const validPassword = (p) => typeof p === 'string' && p.length >= 8 && /\d/.test(p);
const validEmail = (e) => typeof e === 'string' && /^\S+@\S+\.\S+$/.test(e);

// Shape sent to the frontend (never includes the password)
const publicUser = async (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
  createdAt: user.createdAt,
  notesCount: await Note.countDocuments({ user: user._id }),
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Full name is required' });
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (!validPassword(password))
      return res.status(400).json({ message: 'Password needs at least 8 characters, including a number' });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash });

    res.status(201).json({ token: signToken(user._id, false), user: await publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Could not create account' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, remember } = req.body;
    if (!validEmail(email) || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Incorrect email or password' });
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });

    res.json({ token: signToken(user._id, !!remember), user: await publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: await publicUser(req.user) });
});

module.exports = router;