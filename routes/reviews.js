const express = require('express');
const router = express.Router();
const { getDb } = require('../lib/db');
const { authenticateUser } = require('../lib/insecurity');
const challengeService = require('../lib/challengeService');

/**
 * GET /api/reviews
 * Returns reviews (filtered optionally by sandwichId)
 */
router.get('/', (req, res) => {
  const { sandwichId } = req.query;
  const db = getDb();
  let reviews;

  if (sandwichId) {
    reviews = db.prepare('SELECT * FROM reviews WHERE sandwichId = ? ORDER BY id DESC').all(sandwichId);
  } else {
    reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT 50').all();
  }

  res.json({ reviews });
});

/**
 * POST /api/reviews
 * VULNERABLE TO STORED XSS (A05:2025 - Injection)
 * Comments are stored unescaped and returned raw
 */
router.post('/', authenticateUser, (req, res) => {
  const { sandwichId, rating, comment } = req.body;
  if (!sandwichId || !comment) {
    return res.status(400).json({ error: 'sandwichId and comment are required' });
  }

  const userEmail = req.user ? req.user.email : (req.body.userEmail || 'anonymous@sandwich.shop');
  const numericRating = Number(rating) || 5;

  // Check for XSS indicators
  const xssPattern = /(<script|<img|<iframe|<svg|<body|onerror=|onload=|javascript:)/i;
  if (xssPattern.test(comment)) {
    challengeService.solve('xss_reviews');
  }

  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare('INSERT INTO reviews (sandwichId, userEmail, rating, comment, createdAt) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(sandwichId, userEmail, numericRating, comment, now);

  const newReview = {
    id: Number(result.lastInsertRowid),
    sandwichId,
    userEmail,
    rating: numericRating,
    comment,
    createdAt: now
  };

  return res.status(201).json({
    message: 'Thank you for your sandwich review!',
    review: newReview
  });
});

module.exports = router;
