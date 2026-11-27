import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT id, title, method, snapshot, payload_json AS payload, saved_at AS savedAt
       FROM calculation_history
       WHERE user_id = ?
       ORDER BY saved_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    return res.json({ items: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { title, method, snapshot, payload } = req.body || {};
    if (!title || !method) {
      return res.status(400).json({ error: 'title and method are required' });
    }
    const result = await query(
      `INSERT INTO calculation_history (user_id, title, method, snapshot, payload_json)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.user.id,
        String(title).slice(0, 190),
        String(method).slice(0, 80),
        snapshot ? String(snapshot) : null,
        payload ? JSON.stringify(payload) : null
      ]
    );
    return res.status(201).json({
      success: true,
      id: result.insertId,
      savedAt: new Date().toISOString()
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      'DELETE FROM calculation_history WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'History item not found' });
    }
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
