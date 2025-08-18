import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/', async (_req, res) => {
  const { rows } = await query('SELECT id, name FROM doctors ORDER BY name');
  res.json(rows);
});

export default router;
