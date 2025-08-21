import express from 'express';
import { query } from '../db.js';
const router = express.Router();

// Helper: coalesce null-like
function nz(v){ return (v === undefined || v === null || v === '' || v === 'null') ? null : v; }

// GET /surgeries?from=YYYY-MM-DD&to=YYYY-MM-DD&doctor_id=&status=&urgency=
router.get('/', async (req, res) => {
  const { from, to, doctor_id, status, urgency } = req.query;
  const { rows } = await query(
    `SELECT s.*, p.name as patient_name, p.mobile,
            d.name as doctor_name, sv.name as procedure_name
       FROM surgeries s
  LEFT JOIN patients p ON p.patient_id = s.patient_id
  LEFT JOIN doctors  d ON d.id = s.doctor_id
  LEFT JOIN services sv ON sv.service_id = s.service_id
      WHERE ($1::date IS NULL OR s.scheduled_at::date >= $1::date)
        AND ($2::date IS NULL OR s.scheduled_at::date <= $2::date)
        AND ($3::int  IS NULL OR s.doctor_id = $3::int)
        AND ($4::text IS NULL OR s.status = $4::text)
        AND ($5::text IS NULL OR s.urgency = $5::text)
   ORDER BY s.scheduled_at ASC NULLS LAST, s.id DESC`,
    [nz(from), nz(to), nz(doctor_id), nz(status), nz(urgency)]
  );
  res.json(rows || []);
});

// POST /surgeries
router.post('/', async (req, res) => {
  const { patient_id, service_id, doctor_id, ot_room, scheduled_at, duration_minutes, eye, urgency, status, notes } = req.body || {};
  const { rows } = await query(
    `INSERT INTO surgeries (patient_id, service_id, doctor_id, ot_room, scheduled_at, duration_minutes, eye, urgency, status, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,COALESCE($9,'PLANNED'),$10)
     RETURNING *`,
    [patient_id, service_id, doctor_id, ot_room || null, scheduled_at || null, duration_minutes || 60, eye || 'OU', urgency || 'PLANNED', status || 'PLANNED', notes || null]
  );
  res.json(rows[0]);
});

// PUT /surgeries/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { patient_id, service_id, doctor_id, ot_room, scheduled_at, duration_minutes, eye, urgency, status, notes } = req.body || {};
  const { rows } = await query(
    `UPDATE surgeries
        SET patient_id        = COALESCE($2, patient_id),
            service_id        = COALESCE($3, service_id),
            doctor_id         = COALESCE($4, doctor_id),
            ot_room           = COALESCE($5, ot_room),
            scheduled_at      = COALESCE($6, scheduled_at),
            duration_minutes  = COALESCE($7, duration_minutes),
            eye               = COALESCE($8, eye),
            urgency           = COALESCE($9, urgency),
            status            = COALESCE($10, status),
            notes             = COALESCE($11, notes)
      WHERE id = $1
   RETURNING *`,
    [id, patient_id, service_id, doctor_id, ot_room, scheduled_at, duration_minutes, eye, urgency, status, notes]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// DELETE /surgeries/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  await query(`DELETE FROM surgeries WHERE id = $1`, [id]);
  res.json({ ok: true });
});

// GET /surgeries/doctor-availability?doctor_id=&from=&to=
// naive availability based on existing surgeries (no overlap check)
router.get('/doctor-availability', async (req, res) => {
  const { doctor_id, from, to } = req.query;
  if (!doctor_id) return res.status(400).json({ error: 'doctor_id required' });
  const { rows } = await query(
    `SELECT scheduled_at, duration_minutes
       FROM surgeries
      WHERE doctor_id = $1
        AND scheduled_at IS NOT NULL
        AND ($2::date IS NULL OR scheduled_at::date >= $2::date)
        AND ($3::date IS NULL OR scheduled_at::date <= $3::date)
   ORDER BY scheduled_at`,
    [doctor_id, nz(from), nz(to)]
  );
  res.json(rows || []);
});

export default router;
