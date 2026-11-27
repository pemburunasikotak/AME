import { Router } from 'express';
import { query } from '../config/db.js';

const router = Router();

router.get('/engines', async (req, res, next) => {
  try {
    const { brand, search, limit = 100 } = req.query;
    const conditions = [];
    const params = [];

    if (brand) {
      conditions.push('brand = ?');
      params.push(String(brand));
    }
    if (search) {
      conditions.push('(brand LIKE ? OR model LIKE ?)');
      const term = `%${String(search).trim()}%`;
      params.push(term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const safeLimit = Math.min(Math.max(1, Number(limit) || 100), 500);

    const rows = await query(
      `SELECT id, external_id AS externalId, brand, model, application, kw, rpm, raw_json AS raw
       FROM engine_catalog
       ${whereClause}
       ORDER BY kw ASC, rpm ASC
       LIMIT ${safeLimit}`,
      params
    );

    return res.json({ count: rows.length, items: rows });
  } catch (err) {
    return next(err);
  }
});

export default router;
