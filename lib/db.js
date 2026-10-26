const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

let dbInstance = null;

function getDb(config = null) {
  if (dbInstance) return dbInstance;

  const dbPath = config?.dbPath || process.env.DB_PATH || path.join(__dirname, '..', 'data', 'sandwiches.db');
  
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  dbInstance = db;

  // Initialize schema
  initSchema(db);
  // Seed data
  seedData(db);

  // Create a backup copy in backups/ directory if not memory
  if (dbPath !== ':memory:') {
    createBackup(dbPath);
  }

  return db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      passwordHash TEXT,
      name TEXT,
      role TEXT DEFAULT 'customer',
      balance REAL DEFAULT 25.00,
      address TEXT
    );

    CREATE TABLE IF NOT EXISTS sandwiches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      category TEXT,
      description TEXT,
      price REAL,
      ingredients TEXT,
      image TEXT,
      isVip INTEGER DEFAULT 0,
      calories INTEGER
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      total REAL,
      status TEXT DEFAULT 'pending',
      discountCode TEXT,
      notes TEXT,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER,
      sandwichId INTEGER,
      sandwichName TEXT,
      quantity INTEGER,
      unitPrice REAL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sandwichId INTEGER,
      userEmail TEXT,
      rating INTEGER,
      comment TEXT,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discountPercent REAL,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY,
      name TEXT,
      category TEXT,
      difficulty INTEGER,
      description TEXT,
      hint TEXT,
      solved INTEGER DEFAULT 0,
      solvedAt TEXT
    );
  `);
}

function seedData(db) {
  // Check users
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    const users = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'users.json'), 'utf8'));
    const stmt = db.prepare('INSERT INTO users (id, email, passwordHash, name, role, balance, address) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const u of users) {
      stmt.run(u.id, u.email, u.passwordHash, u.name, u.role, u.balance, u.address);
    }
  }

  // Check sandwiches
  const sandwichCount = db.prepare('SELECT COUNT(*) as count FROM sandwiches').get().count;
  if (sandwichCount === 0) {
    const sandwiches = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'sandwiches.json'), 'utf8'));
    const stmt = db.prepare('INSERT INTO sandwiches (id, name, category, description, price, ingredients, image, isVip, calories) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const s of sandwiches) {
      stmt.run(s.id, s.name, s.category, s.description, s.price, JSON.stringify(s.ingredients), s.image, s.isVip ? 1 : 0, s.calories);
    }
  }

  // Check coupons
  const couponCount = db.prepare('SELECT COUNT(*) as count FROM coupons').get().count;
  if (couponCount === 0) {
    const stmt = db.prepare('INSERT INTO coupons (code, discountPercent, active) VALUES (?, ?, ?)');
    stmt.run('FREESUB2025', 100, 1);
    stmt.run('SANDWICH50', 50, 1);
    stmt.run('WELCOME10', 10, 1);
  }

  // Check challenges
  const challengeCount = db.prepare('SELECT COUNT(*) as count FROM challenges').get().count;
  if (challengeCount === 0) {
    const challenges = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'challenges.json'), 'utf8'));
    const stmt = db.prepare('INSERT INTO challenges (id, name, category, difficulty, description, hint, solved) VALUES (?, ?, ?, ?, ?, ?, 0)');
    for (const c of challenges) {
      stmt.run(c.id, c.name, c.category, c.difficulty, c.description, c.hint);
    }
  }

  // Seed sample reviews
  const reviewCount = db.prepare('SELECT COUNT(*) as count FROM reviews').get().count;
  if (reviewCount === 0) {
    const stmt = db.prepare('INSERT INTO reviews (sandwichId, userEmail, rating, comment, createdAt) VALUES (?, ?, ?, ?, ?)');
    stmt.run(1, 'jimmy@sandwich.shop', 5, 'The BLT was crispy and super fresh! Loved the herb aioli.', new Date().toISOString());
    stmt.run(2, 'alice@example.com', 4, 'Very hearty pastrami! Secret recipe is delicious.', new Date().toISOString());
  }

  // Seed sample initial order for testing IDOR
  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
  if (orderCount === 0) {
    const stmtOrder = db.prepare('INSERT INTO orders (id, userId, total, status, discountCode, notes, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
    stmtOrder.run(1, 1, 49.99, 'completed', 'VIP_CHEF', 'Special chef tasting order - keep hot!', new Date().toISOString());
    const stmtItem = db.prepare('INSERT INTO order_items (orderId, sandwichId, sandwichName, quantity, unitPrice) VALUES (?, ?, ?, ?, ?)');
    stmtItem.run(1, 9, 'Admin Truffle Wagyu Melt', 1, 49.99);

    stmtOrder.run(2, 3, 9.99, 'preparing', null, 'Extra mayo please', new Date().toISOString());
    stmtItem.run(2, 1, 'The Classic BLT', 1, 9.99);
  }
}

function createBackup(dbPath) {
  try {
    const backupDir = path.join(__dirname, '..', 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const backupFile = path.join(backupDir, 'sandwich-shop.db.bak');
    // If db file exists, copy it
    if (fs.existsSync(dbPath)) {
      fs.copyFileSync(dbPath, backupFile);
    }
  } catch (err) {
    console.error('Backup creation error:', err.message);
  }
}

module.exports = {
  getDb
};
