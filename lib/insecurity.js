const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'sandwich-secret-key-2025';

/**
 * Weak MD5 hash without salt (A04:2025 - Cryptographic Failures)
 */
function hash(text) {
  return crypto.createHash('md5').update(text || '').digest('hex');
}

/**
 * Authorize user and issue JWT token with hardcoded secret and no expiration
 */
function authorize(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    JWT_SECRET,
    { algorithm: 'HS256' }
  );
}

/**
 * Verify JWT token. Intentionally accepts algorithm 'none' and ignores expiration
 */
function verify(token) {
  if (!token) return null;
  try {
    // Decode header to check algorithm
    const decoded = jwt.decode(token, { complete: true });
    if (decoded && decoded.header && decoded.header.alg === 'none') {
      return decoded.payload;
    }
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

/**
 * Express middleware to authenticate user via Authorization header or cookie
 */
function authenticateUser(req, res, next) {
  let token = null;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    const user = verify(token);
    if (user) {
      req.user = user;
    }
  }
  next();
}

/**
 * Middleware requiring an authenticated user
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

/**
 * Middleware requiring admin role
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Admin role required' });
  }
  next();
}

module.exports = {
  JWT_SECRET,
  hash,
  authorize,
  verify,
  authenticateUser,
  requireAuth,
  requireAdmin
};
