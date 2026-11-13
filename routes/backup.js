const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const backupsDir = path.join(__dirname, '..', 'backups');

/**
 * GET /backups/
 * List backup files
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
  const resolvedBackupsDir = path.resolve(backupsDir);
  const filePath = path.resolve(backupsDir, filename);

  if (
    !filename ||
    filename !== path.basename(filename) ||
    filename.includes('..') ||
    !filePath.startsWith(resolvedBackupsDir + path.sep)
  ) {
    return res.status(403).json({ error: 'Access denied' });
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return res.status(404).json({ error: `File ${filename} not found` });
  }

  return res.sendFile(filePath);
});

module.exports = router;
