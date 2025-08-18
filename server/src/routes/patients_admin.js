import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/* List with pagination & search */
router.get('/', async (req,res) => {
  const { page=1, limit=20, q='' } = req.query;
  const off = (Number(page)-1)*Number(limit);
  const where = q
    ? `WHERE mobile ILIKE $1 OR name ILIKE $1`
    : '';
  const params = q ? [`%${q}%`, limit, off] : [limit, off];

  const list = await query(
    `SELECT patient_id, name, mobile, gender, dob, address
     FROM patients ${where}
     ORDER BY created_at DESC
     LIMIT $${q?2:1} OFFSET $${q?3:2}`, params);
  const total = await query(
    `SELECT count(*)::int AS c FROM patients ${where}`, q ? [`%${q}%`] : []);
  res.json({ rows: list.rows, total: total.rows[0].c });
});

/* Update simple fields */
router.put('/:patient_id', async (req,res) => {
  const { patient_id } = req.params;
  const { name, mobile, gender, dob, address } = req.body;
  const { rows } = await query(
    `UPDATE patients SET
      name=COALESCE($2,name),
      mobile=COALESCE($3,mobile),
      gender=COALESCE($4,gender),
      dob=COALESCE($5,dob),
      address=COALESCE($6,address)
     WHERE patient_id=$1 RETURNING *`,
    [patient_id, name, mobile, gender, dob, address]);
  if (!rows[0]) return res.status(404).json({error:'Not found'});
  res.json(rows[0]);
});

export default router;
