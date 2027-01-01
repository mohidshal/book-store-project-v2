
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Seller = require('../models/Seller');
const auth = require('../middleware/auth');

const router = express.Router();

// Token banane ka function
const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, shopName, phone, password } = req.body;
    const email = req.body.email.trim().toLowerCase();

    // Password schema me validate hota hai, hash karne se pehle check
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if email already exists
    const existingSeller = await Seller.findOne({ email });

    if (existingSeller) {
      return res.status(409).json({
        message: 'This email is already registered. Please login.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const seller = await Seller.create({ name, shopName, email, phone, password: hashedPassword });

    res.status(201).json({
      token: makeToken(seller._id),
      seller: { id: seller._id, name: seller.name, shopName: seller.shopName },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { password } = req.body;
    const email = req.body.email.trim().toLowerCase();

    const seller = await Seller.findOne({ email });
    if (!seller) return res.status(400).json({ message: 'Wrong email or password' });

    const isMatch = await bcrypt.compare(password, seller.password);
    if (!isMatch) return res.status(400).json({ message: 'Wrong email or password' });
    if (seller.isBlocked) return res.status(403).json({ message: 'Account blocked' });

    res.json({
      token: makeToken(seller._id),
      seller: { id: seller._id, name: seller.name, shopName: seller.shopName },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me (protected)
router.get('/me', auth, async (req, res, next) => {
  try {
    const seller = await Seller.findById(req.sellerId).select('-password');
    res.json(seller);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
