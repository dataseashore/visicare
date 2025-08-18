import express from 'express';
import dayjs from 'dayjs';
import { query } from '../db.js';
import { generatePatientId } from '../utils.js';
const router = express.Router();

// Get by phone
router.get('/by-phone/:phone', async (req, res) => {
  const phone = req.params.phone;
  const { rows } = await query('SELECT * FROM patients WHERE mobile=$1', [phone]);
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  const p = rows[0];
  // visits
  const visits = await query('SELECT * FROM visits WHERE patient_id=$1 ORDER BY visit_date DESC LIMIT 25', [p.patient_id]);
  res.json({ patient: p, visits: visits.rows });
});

// Find or create
router.post('/find-or-create', async (req, res) => {
  const { mobile, name, dob, gender, address } = req.body;
  if (!mobile) return res.status(400).json({ error: 'mobile required' });
  let { rows } = await query('SELECT * FROM patients WHERE mobile=$1', [mobile]);
  if (rows[0]) {
    const visits = await query('SELECT * FROM visits WHERE patient_id=$1 ORDER BY visit_date DESC LIMIT 25', [rows[0].patient_id]);
    return res.json({ created:false, patient: rows[0], visits: visits.rows });
  }
  // create new
  const pid = generatePatientId(dob, mobile, new Date().toISOString());
  const ins = await query(`INSERT INTO patients(patient_id, name, mobile, dob, gender, address)
                           VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
                           [pid, name||'New Patient', mobile, dob||null, gender||null, address||null]);
  res.json({ created:true, patient: ins.rows[0], visits: [] });
});

// Add a visit
router.post('/:patient_id/visits', async (req, res) => {
  const { patient_id } = req.params;
  const { doctor_id=null, visit_type='OPD', notes=null } = req.body;
  const now = dayjs();
  const { rows } = await query(`INSERT INTO visits(patient_id, visit_date, visit_type, doctor_id, notes)
                                VALUES ($1,$2,$3,$4,$5) RETURNING *`,
                                [patient_id, now.toISOString(), visit_type, doctor_id, notes]);
  res.json(rows[0]);
});

// Visit history
router.get('/:patient_id/visits', async (req, res) => {
  const { patient_id } = req.params;
  const { rows } = await query('SELECT * FROM visits WHERE patient_id=$1 ORDER BY visit_date DESC LIMIT 50', [patient_id]);
  res.json(rows);
});

export default router;
