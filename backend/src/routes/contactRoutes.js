import { Router } from 'express';
import { query } from '../config/db.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const result = await query(
      `INSERT INTO contact_messages (user_id, name, email, subject, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.user?.id || null,
        String(name).trim().slice(0, 120),
        String(email).trim().slice(0, 190),
        String(subject).trim().slice(0, 190),
        String(message).trim()
      ]
    );
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    return next(err);
  }
});

export default router;
