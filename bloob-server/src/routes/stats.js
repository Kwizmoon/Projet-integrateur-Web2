import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const statsRouter = Router();

const MAX_KILLS_PER_SECOND = 1000; // set to a large number for now, change depending on tests rresults

function findStats(userId) {
  return db.prepare('SELECT * FROM stats WHERE user_id = ?').get(userId);
}

function toStats(row) {
  return { totalKills: row.total_kills, bestSeconds: row.best_seconds, bestLevel: row.best_level };
}

function validateEnd(body) {
  const errors = {};
  const { survivedSeconds, enemiesKilled, level } = body ?? {};
  if (typeof survivedSeconds !== 'number' || !Number.isFinite(survivedSeconds) || survivedSeconds < 0) {
    errors.survivedSeconds = 'A number of seconds, 0 or more';
  }
  if (!Number.isInteger(enemiesKilled) || enemiesKilled < 0) {
    errors.enemiesKilled = 'A whole number, 0 or more';
  }
  if (!Number.isInteger(level) || level < 1 || level > 200) {
    errors.level = 'A whole number between 1 and 200';
  }
  return errors;
}

// READ my stats
statsRouter.get('/me', requireAuth, (req, res) => {
  const stats = findStats(req.user.id);
  if (!stats) {
    res.status(404).json({ error: { message: 'Stats not found' } });
    return;
  }
  res.status(200).json({ stats: toStats(stats) });
});

// READ everyone's stats (not admin only) - Player can see for now
statsRouter.get('/', requireAuth, (_req, res) => {
  const players = db
    .prepare(
      `SELECT u.username, s.total_kills AS totalKills, s.best_seconds AS bestSeconds, s.best_level AS bestLevel
       FROM stats s JOIN users u ON u.id = s.user_id
       ORDER BY s.best_seconds DESC`
    )
    .all();
  res.status(200).json({ players });
});

// UPDATE: a game starts, the server notes the time
statsRouter.post('/start', requireAuth, (req, res) => { 
  const info = db.prepare('UPDATE stats SET run_started_at = ? WHERE user_id = ?').run(Date.now(), req.user.id);
  if (info.changes === 0) {
    res.status(404).json({ error: { message: 'Stats not found' } });
    return;
  }
  res.status(200).json({ started: true });
});

// UPDATE: the player died, apply the result
statsRouter.patch('/me', requireAuth, (req, res) => {
  const stats = findStats(req.user.id);
  if (!stats) {
    res.status(404).json({ error: { message: 'Stats not found' } });
    return;
  }
  if (stats.run_started_at === null) {
    res.status(409).json({ error: { message: 'No game in progress' } });
    return;
  }
  const errors = validateEnd(req.body);
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: { message: 'Validation failed', errors } });
    return;
  }
  const { survivedSeconds, enemiesKilled, level } = req.body;

  // The server decides the time: never more than the real time that has passed, 
  const elapsed = (Date.now() - stats.run_started_at) / 1000;
  const seconds = Math.round(Math.min(survivedSeconds, elapsed) * 10) / 10;
  

  if (enemiesKilled > Math.ceil(seconds * MAX_KILLS_PER_SECOND)) {
    res.status(400).json({
      error: { message: 'Invalid result', errors: { enemiesKilled: 'Bloob is not capable of killing this many...' } },
    });
    return;
  }

  db.prepare(
    `UPDATE stats SET
       total_kills = total_kills + ?,
       best_seconds = MAX(best_seconds, ?),
       best_level = MAX(best_level, ?),
       run_started_at = NULL
     WHERE user_id = ?`
  ).run(enemiesKilled, seconds, level, req.user.id);
  res.status(200).json({ stats: toStats(findStats(req.user.id)) });
});