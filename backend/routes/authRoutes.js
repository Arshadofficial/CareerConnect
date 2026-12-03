const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'career_connect_simple_secret_key', {
    expiresIn: '7d',
  });
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    phone: user.phone,
    skills: user.skills,
    education: user.education,
    experience: user.experience,
    bio: user.bio,
    companyName: user.companyName,
    companyDescription: user.companyDescription,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, companyName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Only allow seeker or employer to register publicly
    const safeRole = role === 'employer' ? 'employer' : 'seeker';

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: safeRole,
      companyName: safeRole === 'employer' ? companyName || `${name}'s Company` : '',
    });

    res.status(201).json({
      token: createToken(user._id),
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: createToken(user._id),
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/profile
router.get('/profile', protect, (req, res) => {
  res.json(formatUser(req.user));
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const editableFields = [
      'name',
      'phone',
      'skills',
      'education',
      'experience',
      'bio',
      'companyName',
      'companyDescription',
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    });

    const updated = await req.user.save();
    res.json(formatUser(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
