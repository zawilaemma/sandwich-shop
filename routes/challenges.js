const express = require('express');
const router = express.Router();
const challengeService = require('../lib/challengeService');

/**
 * GET /api/challenges
 * Returns all challenges and progress statistics
 */
router.get('/', (req, res) => {
  const challenges = challengeService.getAll();
  const stats = challengeService.getStats();
  res.json({ stats, challenges });
});

/**
 * GET /api/challenges/events
 * Real-time Server-Sent Events (SSE) stream for challenge solve notifications
 */
router.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send initial ping
  res.write(`data: ${JSON.stringify({ type: 'connected', stats: challengeService.getStats() })}\n\n`);

  const onSolved = (challenge) => {
    res.write(`data: ${JSON.stringify({ type: 'solved', challenge, stats: challengeService.getStats() })}\n\n`);
  };

  const onReset = () => {
    res.write(`data: ${JSON.stringify({ type: 'reset', stats: challengeService.getStats() })}\n\n`);
  };

  challengeService.on('challengeSolved', onSolved);
  challengeService.on('challengesReset', onReset);

  req.on('close', () => {
    challengeService.removeListener('challengeSolved', onSolved);
    challengeService.removeListener('challengesReset', onReset);
  });
});

/**
 * POST /api/challenges/reset
 * Resets all challenges to unsolved state
 */
router.post('/reset', (req, res) => {
  challengeService.reset();
  res.json({ message: 'All challenges have been reset', stats: challengeService.getStats() });
});

module.exports = router;
