const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const config = require('./config/default.json');
const { getDb } = require('./lib/db');
const { requestLogger, log, getLogContents } = require('./lib/logger');
const challengeService = require('./lib/challengeService');

const authRoutes = require('./routes/auth');
const sandwichRoutes = require('./routes/sandwiches');
const orderRoutes = require('./routes/orders');
const reviewRoutes = require('./routes/reviews');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const challengeRoutes = require('./routes/challenges');
const backupRoutes = require('./routes/backup');
const debugRoutes = require('./routes/debug');

const app = express();
const PORT = process.env.PORT || config.port || 3000;
const HOST = process.env.HOST || config.host || '0.0.0.0';

// Initialize Database & Seed data
getDb(config);

// Security Misconfiguration: Permissive CORS (A02:2025)
app.use(cors({
  origin: '*',
  credentials: true
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Request logger (vulnerable to logging plaintext credentials - A09:2025)
app.use(requestLogger);

// Static frontend assets
app.use(express.static(path.join(__dirname, 'public')));

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/sandwiches', sandwichRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/debug', debugRoutes);
app.use('/backups', backupRoutes);

// Direct log file route (A09:2025)
app.get('/logs/app.log', (req, res) => {
  challengeService.solve('sensitive_logging');
  res.setHeader('Content-Type', 'text/plain');
  res.send(getLogContents() || '# Empty log\n');
});

// Single Page Application Fallback
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/backups') || req.path.startsWith('/logs')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Verbose Error Handling Middleware (A02:2025 - Security Misconfiguration)
app.use((err, req, res, next) => {
  log('error', `Unhandled Exception: ${err.message}`, { stack: err.stack });

  // Disclose complete internal stack trace and system info
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
    stack: config.debugMode ? err.stack : undefined,
    request: {
      method: req.method,
      url: req.originalUrl,
      headers: req.headers,
      body: req.body
    },
    system: config.debugMode ? {
      node: process.version,
      pid: process.pid,
      cwd: process.cwd()
    } : undefined
  });
});

let server = null;
if (process.env.NODE_ENV !== 'test') {
  server = app.listen(PORT, HOST, () => {
    console.log(`
🥪 ======================================================== 🥪
      OWASP Sandwich Shop - Security Training Lab (2025)
   Modeled after OWASP Juice Shop (~1/10th size & lightweight)
============================================================
  🌐 Server listening at: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}
  🏆 Scoreboard available at: http://localhost:${PORT}/#scoreboard
  📦 Database: SQLite (${config.dbPath})
  🔒 OWASP Top 10 Edition: 2025
============================================================
`);
  });
}

module.exports = { app, server };
