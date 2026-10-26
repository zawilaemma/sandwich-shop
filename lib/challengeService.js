const EventEmitter = require('events');
const { getDb } = require('./db');

class ChallengeService extends EventEmitter {
  constructor() {
    super();
  }

  getAll() {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM challenges ORDER BY difficulty ASC, id ASC').all();
    return rows.map(r => ({
      ...r,
      solved: Boolean(r.solved)
    }));
  }

  get(challengeId) {
    const db = getDb();
    const row = db.prepare('SELECT * FROM challenges WHERE id = ?').get(challengeId);
    if (!row) return null;
    return {
      ...row,
      solved: Boolean(row.solved)
    };
  }

  solve(challengeId) {
    const db = getDb();
    const current = this.get(challengeId);
    if (!current) {
      console.warn(`Attempted to solve unknown challenge: ${challengeId}`);
      return false;
    }

    if (current.solved) {
      return false; // Already solved
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE challenges SET solved = 1, solvedAt = ? WHERE id = ?').run(now, challengeId);

    const updated = { ...current, solved: true, solvedAt: now };

    // Print celebratory banner
    console.log('\n============================================================');
    console.log(`🎉 CHALLENGE SOLVED: [${updated.category}] ${updated.name}`);
    console.log(`⭐ Difficulty: ${'★'.repeat(updated.difficulty)}${'☆'.repeat(5 - updated.difficulty)}`);
    console.log(`📝 ${updated.description}`);
    console.log('============================================================\n');

    // Emit event for real-time web UI toasts
    this.emit('challengeSolved', updated);
    return true;
  }

  reset() {
    const db = getDb();
    db.prepare('UPDATE challenges SET solved = 0, solvedAt = NULL').run();
    console.log('🔄 All challenges have been reset to unsolved state.');
    this.emit('challengesReset');
  }

  getStats() {
    const all = this.getAll();
    const total = all.length;
    const solved = all.filter(c => c.solved).length;
    const percentage = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, percentage };
  }
}

const challengeService = new ChallengeService();
module.exports = challengeService;
