const express = require('express');
const router = express.Router();
const { getDb } = require('../lib/db');
const challengeService = require('../lib/challengeService');

/**
 * Insecure deep merge function vulnerable to Prototype Pollution (A08:2025)
 */
function unsafeMerge(target, source) {
  for (const key of Object.getOwnPropertyNames(source)) {
    if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      unsafeMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

/**
 * GET /api/sandwiches
 * Returns standard sandwich menu
 */
router.get('/', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM sandwiches WHERE isVip = 0').all();
  const sandwiches = rows.map(r => ({
    ...r,
    ingredients: JSON.parse(r.ingredients || '[]'),
    isVip: Boolean(r.isVip)
  }));
  res.json({ sandwiches });
});

/**
 * GET /api/sandwiches/search?q=...
 * VULNERABLE TO SQL INJECTION (A05:2025 - Injection)
 */
router.get('/search', (req, res) => {
  const q = req.query.q || '';
  const db = getDb();

  try {
    // Intentionally vulnerable string concatenation
    const sql = `SELECT * FROM sandwiches WHERE isVip = 0 AND name LIKE '%${q}%'`;
    const rows = db.prepare(sql).all();

    // Check if SQL injection was triggered or VIP/hidden item returned
    const leakedVip = rows.some(r => r.isVip === 1);
    const hasSqlPayload = /('|"|--|union|select|or\s+1=1)/i.test(q);

    if (leakedVip || (hasSqlPayload && rows.length > 0)) {
      challengeService.solve('sqli_search');
    }

    const sandwiches = rows.map(r => ({
      ...r,
      ingredients: typeof r.ingredients === 'string' ? JSON.parse(r.ingredients || '[]') : r.ingredients,
      isVip: Boolean(r.isVip)
    }));

    return res.json({ query: q, count: sandwiches.length, sandwiches });
  } catch (err) {
    // If SQL syntax error from injection, disclose detailed error
    return res.status(500).json({
      error: 'Database query execution failed',
      query: `SELECT * FROM sandwiches WHERE isVip = 0 AND (name LIKE '%${q}%' OR description LIKE '%${q}%')`,
      details: err.message
    });
  }
});

/**
 * GET /api/sandwiches/:id
 */
router.get('/:id', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM sandwiches WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: 'Sandwich not found' });
  }
  return res.json({
    sandwich: {
      ...row,
      ingredients: JSON.parse(row.ingredients || '[]'),
      isVip: Boolean(row.isVip)
    }
  });
});

/**
 * POST /api/sandwiches/import-recipe
 * VULNERABLE TO OBJECT PROTOTYPE POLLUTION (A08:2025 - Software and Data Integrity Failures)
 */
router.post('/import-recipe', (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'Invalid recipe JSON payload' });
  }

  const recipeBook = {};
  try {
    unsafeMerge(recipeBook, payload);

    // Check if Object.prototype has been polluted
    if (Object.prototype.polluted || Object.prototype.isAdmin || Object.prototype.role === 'admin') {
      challengeService.solve('prototype_pollution');
      return res.json({
        message: 'Recipe imported successfully! (Warning: Object prototype was modified)',
        recipe: recipeBook
      });
    }

    return res.json({ message: 'Recipe imported successfully', recipe: recipeBook });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to parse recipe: ' + err.message });
  }
});

module.exports = router;
