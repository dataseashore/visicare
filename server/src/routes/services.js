import express from 'express';
import { query } from '../db.js';
const router = express.Router();

// List services (procedures/diagnostics/consultation/etc)
router.get('/', async (req, res) => {
  const { category } = req.query;
  let sql = 'SELECT * FROM services WHERE is_active=true';
  const params = [];
  if (category) { params.push(category); sql += ' AND category=$1'; }
  sql += ' ORDER BY category, name';
  const { rows } = await query(sql, params);
  res.json(rows);
});

export default router;
