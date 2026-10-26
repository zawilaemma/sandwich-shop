const express = require('express');
const router = express.Router();
const { getDb } = require('../lib/db');
const { hash, authorize, authenticateUser } = require('../lib/insecurity');
const challengeService = require('../lib/challengeService');

// In-memory counter for rapid failed attempts tracking (A07:2025 demo)
let failedAttempts = 0;

/**
 * POST /api/auth/register
 */
router.post('/register', (req, res) => {
  const { email, password, name, address } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = getDb();
  try {
    const passwordHash = hash(password); // Unsalted MD5
    const stmt = db.prepare('INSERT INTO users (email, passwordHash, name, role, balance, address) VALUES (?, ?, ?, ?, ?, ?)');
    const result = stmt.run(email, passwordHash, name || 'Customer', 'customer', 25.00, address || '');
    
    const newUser = {
      id: Number(result.lastInsertRowid),
      email,
      name: name || 'Customer',
      role: 'customer',
      balance: 25.00,
      address: address || ''
    };

    const token = authorize(newUser);
    res.cookie('token', token, { httpOnly: false });
    return res.status(201).json({ user: newUser, token });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    return res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/auth/login
 * VULNERABLE: No rate limiting (A07:2025), weak MD5 hash (A04:2025)
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = getDb();
  const passwordHash = hash(password);

  const user = db.prepare('SELECT * FROM users WHERE email = ? AND passwordHash = ?').get(email, passwordHash);

  if (!user) {
    failedAttempts++;
    // If someone does multiple rapid brute-force attempts without lockout
    if (failedAttempts >= 5) {
      challengeService.solve('brute_force_login');
    }
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // If successfully logged in as admin with cracked/bruteforced credentials
  if (user.role === 'admin') {
    challengeService.solve('weak_crypto');
  }

  const token = authorize(user);
  res.cookie('token', token, { httpOnly: false });

  const safeUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    balance: user.balance,
    address: user.address
  };

  return res.json({ user: safeUser, token });
});

/**
 * GET /api/auth/me
 */
router.get('/me', authenticateUser, (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const db = getDb();
  const user = db.prepare('SELECT id, email, name, role, balance, address FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json({ user });
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  return res.json({ message: 'Logged out successfully' });
});

module.exports = router;
