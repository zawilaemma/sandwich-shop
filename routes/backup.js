const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const challengeService = require('../lib/challengeService');

const backupsDir = path.join(__dirname, '..', 'backups');

/**
 * GET /backups/
 * Directory listing or file download vulnerable to exposure (A02:2025)
 */
router.get('/', (req, res) => {
  if (!fs.existsSync(backupsDir)) {
    return res.status(404).json({ error: 'No backups found' });
  }

  const files = fs.readdirSync(backupsDir);
  const fileList = files.map(f => {
    const stats = fs.statSync(path.join(backupsDir, f));
    return {
      filename: f,
      size: stats.size,
      updatedAt: stats.mtime
    };
  });

  return res.json({
    message: 'Index of /backups',
    files: fileList
  });
});

/**
 * GET /backups/:file
 */
router.get('/:file', (req, res) => {
  const filename = req.params.file;
  const filePath = path.join(backupsDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: `File ${filename} not found` });
  }

  // Solves challenge if the database backup is retrieved
  if (filename.includes('sandwich-shop.db.bak') || filename.endsWith('.db') || filename.endsWith('.bak')) {
    challengeService.solve('exposed_backup');
  }

  return res.sendFile(filePath);
});

module.exports = router;
