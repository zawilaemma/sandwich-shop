const express = require('express');
const router = express.Router();
const os = require('os');
const { getDb } = require('../lib/db');
const { authenticateUser, requireAdmin } = require('../lib/insecurity');

/**
 * GET /api/admin/users
 * Returns list of all users
 */
router.get('/users', authenticateUser, requireAdmin, (req, res) => {
  const db = getDb();
  const users = db.prepare('SELECT id, email, passwordHash, name, role, balance, address FROM users').all();
  res.json({ count: users.length, users });
});

/**
 * GET /api/admin/system
 * Server diagnostics and environment overview
 */
router.get('/system', authenticateUser, requireAdmin, (req, res) => {
  const db = getDb();
  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const sandwichCount = db.prepare('SELECT COUNT(*) as count FROM sandwiches').get().count;

  res.json({
    system: {
      platform: os.platform(),
      release: os.release(),
      uptime: process.uptime(),
      nodeVersion: process.version,
      memoryUsage: process.memoryUsage(),
      stats: {
        totalUsers: userCount,
        totalOrders: orderCount,
        totalSandwiches: sandwichCount
      }
    }
  });
});

module.exports = router;
