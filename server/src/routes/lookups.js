import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/genders', async (_req, res) => {
  const { rows } = await query(
    'SELECT code, label FROM genders WHERE is_active=true ORDER BY sort_order, label'
  );
  res.json(rows);
});

export default router;
