import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT id, name, schema_version AS schemaVersion,
              workspace_json AS workspace, fields_json AS fields,
              saved_at AS savedAt, updated_at AS updatedAt
       FROM integrated_projects
       WHERE user_id = ?
       ORDER BY updated_at DESC
       LIMIT 100`,
      [req.user.id]
    );
    return res.json({ items: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { name, schema, workspace, fields } = req.body || {};
    if (!name || !workspace || !fields) {
      return res.status(400).json({ error: 'name, workspace, and fields are required' });
    }
    const cleanName = String(name).trim().slice(0, 190);
    await query(
      `INSERT INTO integrated_projects (user_id, name, schema_version, workspace_json, fields_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         schema_version = VALUES(schema_version),
         workspace_json = VALUES(workspace_json),
         fields_json = VALUES(fields_json),
         updated_at = CURRENT_TIMESTAMP`,
      [
        req.user.id,
        cleanName,
        String(schema || 'arus.integrated.design.v21').slice(0, 60),
        JSON.stringify(workspace),
        JSON.stringify(fields)
      ]
    );
    return res.status(201).json({ success: true, name: cleanName });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      'DELETE FROM integrated_projects WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
