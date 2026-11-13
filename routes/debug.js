const express = require('express');
const router = express.Router();
const { getLogContents } = require('../lib/logger');

/**
 * GET /api/debug/env
 * Environment diagnostics
 */
router.get('/env', (req, res) => {
  res.json({
    debug: true,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'sandwich-secret-key-2025',
    dbPath: process.env.DB_PATH || 'data/sandwiches.db',
    serverPid: process.pid,
    serverUptime: process.uptime(),
    serverPlatform: process.platform,
    envVariables: {
      PATH: process.env.PATH,
      USER: process.env.USER,
      PWD: process.env.PWD,
      NODE_VERSION: process.version
    }
  });
});

/**
 * GET /api/debug/error
 * Diagnostic test error endpoint
 */
router.get('/error', (req, res, next) => {
  const err = new Error('Diagnostic simulated unhandled exception: Failed to process deli slicer calibration');
  err.stack = err.stack + '\n    at DeliSlicerService.calibrate (/app/services/deli.js:42:15)';
  next(err);
});

/**
 * GET /api/debug/logs
 * Application log viewer
 */
router.get('/logs', (req, res) => {
  const contents = getLogContents();
  res.setHeader('Content-Type', 'text/plain');
  return res.send(contents || '# Log file empty\n');
});

module.exports = router;
