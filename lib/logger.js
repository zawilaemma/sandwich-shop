const fs = require('fs');
const path = require('path');
const challengeService = require('./challengeService');

const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logFile = path.join(logDir, 'app.log');

function log(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const entry = `[${timestamp}] [${level.toUpperCase()}] ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}\n`;
  
  // Write to console
  if (level === 'error') {
    console.error(entry.trim());
  } else {
    console.log(entry.trim());
  }

  // Write to file (appends sensitive credentials plaintextly - A09:2025)
  try {
    fs.appendFileSync(logFile, entry);
  } catch (err) {
    console.error('Failed to write log:', err.message);
  }

  // If password or sensitive card data is logged, check challenge
  if (meta.password || (meta.body && meta.body.password)) {
    challengeService.solve('sensitive_logging');
  }
}

function requestLogger(req, res, next) {
  // Intentionally logs full body including passwords and credit card numbers (A09:2025)
  const meta = {
    ip: req.ip || req.socket.remoteAddress,
    method: req.method,
    url: req.originalUrl,
    body: req.body
  };

  log('info', `HTTP ${req.method} ${req.originalUrl}`, meta);
  next();
}

function getLogContents() {
  if (fs.existsSync(logFile)) {
    return fs.readFileSync(logFile, 'utf8');
  }
  return '';
}

module.exports = {
  log,
  requestLogger,
  getLogContents,
  logFile
};
