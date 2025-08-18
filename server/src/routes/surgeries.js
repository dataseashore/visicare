import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/', async (req,res)=>{
  const { start, end } = req.query; // ISO strings
  const { rows } = await query(
    `SELECT s.*, p.name as patient_name, p.mobile,
            d.name as doctor_name, sv.name as procedure_name
     FROM surgeries s
     LEFT JOIN patients p ON p.patient_id=s.patient_id
     LEFT JOIN doctors d ON d.id=s.doctor_id
     LEFT JOIN services sv ON sv.service_id=s.service_id
     WHERE ($1::timestamp IS NULL OR s.scheduled_at >= $1::timestamp)
       AND ($2::timestamp IS NULL OR s.scheduled_at <= $2::timestamp)
     ORDER BY s.scheduled_at`,
    [start||null, end||null]);
  res.json(rows);
});

router.post('/', async (req,res)=>{
  const { patient_id, service_id, eye='OU', doctor_id, ot_room, scheduled_at, notes } = req.body;
  const { rows } = await query(
    `INSERT INTO surgeries(patient_id,service_id,eye,doctor_id,ot_room,scheduled_at,notes)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [patient_id, service_id, eye, doctor_id, ot_room, scheduled_at, notes]);
  res.json(rows[0]);
});

router.put('/:id', async (req,res)=>{
  const { id } = req.params;
  const { scheduled_at, doctor_id, ot_room, status, notes } = req.body;
  const { rows } = await query(
    `UPDATE surgeries SET
       scheduled_at=COALESCE($2,scheduled_at),
       doctor_id=COALESCE($3,doctor_id),
       ot_room=COALESCE($4,ot_room),
       status=COALESCE($5,status),
       notes=COALESCE($6,notes)
     WHERE id=$1 RETURNING *`,
    [id, scheduled_at, doctor_id, ot_room, status, notes]);
  if(!rows[0]) return res.status(404).json({error:'Not found'});
  res.json(rows[0]);
});

router.delete('/:id', async (req,res)=>{
  const { id } = req.params;
  await query(`DELETE FROM surgeries WHERE id=$1`, [id]);
  res.json({ ok:true });
});

export default router;
