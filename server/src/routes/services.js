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

// services.js
router.post('/upsert', async (req, res) => {
  try {
    const { code, name, rate=0, sac='', eye_required=false, category, active=true, sort_order=null } = req.body;
    if (!code || !name || !category) {
      return res.status(400).json({ error: 'code, name, and category are required' });
    }

    const { rows } = await query(
      `INSERT INTO services (code, name, rate, sac, eye_required, category, active, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name,
         rate = EXCLUDED.rate,
         sac = EXCLUDED.sac,
         eye_required = EXCLUDED.eye_required,
         category = EXCLUDED.category,
         active = EXCLUDED.active,
         sort_order = EXCLUDED.sort_order
       RETURNING *`,
      [code, name, rate, sac, eye_required, category, active, sort_order]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error('POST /services/upsert failed:', err);
    res.status(500).json({ error: 'Failed to save service' });
  }
});


export default router;
