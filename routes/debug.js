const express = require('express');
const router = express.Router();
const challengeService = require('../lib/challengeService');
const { getLogContents } = require('../lib/logger');

/**
 * GET /api/debug/env
 * VULNERABLE TO SENSITIVE INFO DISCLOSURE (A02:2025 - Security Misconfiguration)
 */
router.get('/env', (req, res) => {
  challengeService.solve('verbose_debug');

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
 * Deliberately triggers unhandled error to show verbose stack trace
 */
router.get('/error', (req, res, next) => {
  challengeService.solve('verbose_debug');
  const err = new Error('Diagnostic simulated unhandled exception: Failed to process deli slicer calibration');
  err.stack = err.stack + '\n    at DeliSlicerService.calibrate (/app/services/deli.js:42:15)';
  next(err);
});

/**
 * GET /logs/app.log
 * VULNERABLE TO LOG EXPOSURE (A09:2025 - Security Logging Failures)
 */
router.get('/logs', (req, res) => {
  challengeService.solve('sensitive_logging');
  const contents = getLogContents();
  res.setHeader('Content-Type', 'text/plain');
  return res.send(contents || '# Log file empty\n');
});

module.exports = router;
