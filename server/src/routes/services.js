import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/**
 * GET /services
 * Query params:
 *   - category: OPD | PROCEDURE | DIAGNOSTIC | LAB | OPTICAL (case-insensitive)
 *   - show_disabled: 1|true to include inactive rows
 */
router.get('/', async (req, res) => {
  try {
    const cat = (req.query.category || '').toUpperCase();
    const showDisabled =
      req.query.show_disabled === '1' || req.query.show_disabled === 'true';

    const params = [];
    const where = [];

    if (cat) {
      params.push(cat);
      where.push(`UPPER(category) = $${params.length}`);
    }
    if (!showDisabled) {
      where.push('is_active = true');
    }

    let sql = 'SELECT * FROM services';
    if (where.length) sql += ' WHERE ' + where.join(' AND ');

    // If sort_order column exists, it will be honored; otherwise it's ignored.
    sql += ' ORDER BY sort_order NULLS LAST, name';

    const { rows } = await query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /services failed:', err);
    res.status(500).json({ error: 'Failed to load services' });
  }
});

export default router;
