import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/* --- helpers --- */
function genPatientId(dob, mobile) {
  // dob: YYYY-MM-DD or ISO. ID = DDMMYY-last4Mobile-MMYY(now)
  const d = new Date(dob);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  const last4 = String(mobile || '').slice(-4) || '0000';
  const now = new Date();
  const mmyy = String(now.getMonth() + 1).padStart(2, '0') + String(now.getFullYear()).slice(-2);
  return `${dd}${mm}${yy}-${last4}-${mmyy}`;
}

/* -----------------------------------------------------------
   GET /patients/by-phone/:phone?all=1
   - all=1 returns {patients:[...]}, each minimal row
   - without all=1 keeps backward-compat: {patient, visits}
----------------------------------------------------------- */
router.get('/by-phone/:phone', async (req, res) => {
  const { phone } = req.params;
  const wantAll = req.query.all === '1' || req.query.multi === '1';

  const { rows: people } = await query(
    `SELECT patient_id, name, mobile, gender, dob, address
       FROM patients
      WHERE mobile = $1
      ORDER BY name ASC, dob NULLS LAST`,
    [phone]
  );

  if (wantAll) {
    return res.json({ patients: people });
  }

  if (people.length === 0) return res.status(404).json({ error: 'not found' });

  const p = people[0];
  const visits = await query(
    `SELECT v.id, v.visit_date, v.visit_type,
            d.name AS doctor_name
       FROM visits v
       LEFT JOIN doctors d ON d.id = v.doctor_id
      WHERE v.patient_id = $1
      ORDER BY v.visit_date DESC
      LIMIT 25`,
    [p.patient_id]
  );

  res.json({ patient: p, visits: visits.rows });
});

/* -----------------------------------------------------------
   POST /patients/create
   Always creates a new patient row (even if mobile already has others).
   Body: { mobile, name, dob, gender, address }
   Returns { patient, visits: [] }
----------------------------------------------------------- */
router.post('/create', async (req, res) => {
  const { mobile, name, dob, gender, address } = req.body || {};
  if (!mobile || !name) {
    return res.status(400).json({ error: 'mobile and name are required' });
  }
  const pid = dob ? genPatientId(dob, mobile) : genPatientId(new Date(), mobile);

  const { rows } = await query(
    `INSERT INTO patients (patient_id, mobile, name, dob, gender, address)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING patient_id, name, mobile, gender, dob, address`,
    [pid, mobile, name, dob || null, gender || null, address || null]
  );

  return res.json({ patient: rows[0], visits: [] });
});

/* -----------------------------------------------------------
   GET /patients/:id/visits  (recent history)
----------------------------------------------------------- */
router.get('/:id/visits', async (req, res) => {
  const { id } = req.params;
  const { rows } = await query(
    `SELECT v.id, v.visit_date, v.visit_type,
            d.name AS doctor_name
       FROM visits v
       LEFT JOIN doctors d ON d.id = v.doctor_id
      WHERE v.patient_id = $1
      ORDER BY v.visit_date DESC
      LIMIT 50`,
    [id]
  );
  res.json(rows);
});

/* -----------------------------------------------------------
   POST /patients/:id/visits  (create a visit)
   Body: { doctor_id, visit_type }
----------------------------------------------------------- */
router.post('/:id/visits', async (req, res) => {
  const { id } = req.params;
  const { doctor_id, visit_type } = req.body || {};
  const vt = visit_type || 'OPD';
  const { rows } = await query(
    `INSERT INTO visits (patient_id, doctor_id, visit_type, visit_date)
     VALUES ($1,$2,$3, NOW())
     RETURNING id, patient_id, doctor_id, visit_type, visit_date`,
    [id, doctor_id || null, vt]
  );
  res.json(rows[0]);
});

export default router;
