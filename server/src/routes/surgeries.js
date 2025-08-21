// server/src/routes/surgeries.js
import express from 'express';
import { query } from '../db.js';

const router = express.Router();
const nz = v => (v === undefined || v === null || v === '' || v === 'null') ? null : v;

/* ---------------- status / urgency normalization ---------------- */
const normalizeStatus = (s) => {
  const k = String(s || '').trim().toLowerCase();
  if (['scheduled','schedule','sch'].includes(k)) return 'Scheduled';
  if (['completed','complete','done'].includes(k)) return 'Completed';
  if (['cancelled','canceled','cancel'].includes(k)) return 'Cancelled';
  if (['postponed','postpone','delay','delayed'].includes(k)) return 'Postponed';
  // accept already-capitalized valid values
  if (['Scheduled','Completed','Cancelled','Postponed'].includes(String(s))) return String(s);
  // map your old app words to DB values
  if (['planned','plan','pln','confirmed','confirm','cnf','in ot','in_ot','in-ot','inot','ot'].includes(k)) return 'Scheduled';
  return 'Scheduled';
};

const normalizeUrgency = (u) => {
  const k = String(u || '').trim().toLowerCase();
  if (k === 'urgent') return 'Urgent';
  if (k === 'emergency') return 'Emergency';
  return 'Planned';
};

/* ---------------- eye normalization (reads CHECK once) ---------------- */
let eyeAllowedCache = null;
async function getEyeAllowed() {
  if (eyeAllowedCache) return eyeAllowedCache;
  try {
    const { rows } = await query(
      `SELECT pg_get_constraintdef(c.oid) AS def
         FROM pg_constraint c
         JOIN pg_class t ON c.conrelid = t.oid
        WHERE t.relname='surgeries' AND c.conname='surgeries_eye_check'
        LIMIT 1`
    );
    const def = rows?.[0]?.def || '';
    const tokens = [];
    for (const m of def.matchAll(/'(.*?)'/g)) tokens.push((m[1] || '').toUpperCase());
    eyeAllowedCache = new Set(tokens.length ? tokens : ['OD','OS','OU','RE','LE']);
  } catch {
    eyeAllowedCache = new Set(['OD','OS','OU','RE','LE']);
  }
  return eyeAllowedCache;
}
function pickAllowed(preferred, allowed) {
  for (const p of preferred) if (allowed.has(p)) return p;
  return null;
}
async function normalizeEyeAsync(eye) {
  const allowed = await getEyeAllowed();
  const k = String(eye || '').trim().toUpperCase();
  if (allowed.has(k)) return k;

  const both = pickAllowed(['OU','BOTH'], allowed) || 'OU';
  const right = pickAllowed(['OD','RE','RIGHT'], allowed) || both;
  const left  = pickAllowed(['OS','LE','LEFT'],  allowed) || both;

  if (['RE','OD','RIGHT'].includes(k)) return right;
  if (['LE','OS','LEFT'].includes(k))  return left;
  if (['OU','BOTH','BE','B/E'].includes(k)) return both;
  return both;
}

/* ---------------- routes ---------------- */
// GET /surgeries?from=&to=&date=&doctor_id=&status=&urgency=
router.get('/', async (req, res) => {
  const { from, to, date, doctor_id, status, urgency } = req.query;
  const fromDate = date || from || null;
  const toDate   = date || to   || null;
  const statusNorm  = status ? normalizeStatus(status)   : null;
  const urgencyNorm = urgency ? normalizeUrgency(urgency): null;

  const { rows } = await query(
    `SELECT s.*,
            60 AS duration_minutes,               -- virtual 1h for UI
            p.name AS patient_name, p.mobile,
            d.name AS doctor_name,
            sv.name AS procedure_name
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
    [nz(fromDate), nz(toDate), nz(doctor_id), nz(statusNorm), nz(urgencyNorm)]
  );
  res.json(rows || []);
});

// POST /surgeries
router.post('/', async (req, res) => {
  const { patient_id, service_id, doctor_id, scheduled_at, eye, urgency, status, notes } = req.body || {};
  if (!patient_id || !service_id || !doctor_id || !scheduled_at) {
    return res.status(400).json({ error: 'patient_id, service_id, doctor_id, scheduled_at required' });
  }
  const statusNorm  = normalizeStatus(status);
  const urgencyNorm = normalizeUrgency(urgency);
  const eyeNorm     = await normalizeEyeAsync(eye || 'OU');

  const { rows } = await query(
    `INSERT INTO surgeries (patient_id, service_id, doctor_id, scheduled_at, eye, urgency, status, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *, 60 AS duration_minutes`,
    [patient_id, service_id, doctor_id, scheduled_at, eyeNorm, urgencyNorm, statusNorm, notes || null]
  );
  res.json(rows[0]);
});

// PUT /surgeries/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  let { patient_id, service_id, doctor_id, scheduled_at, eye, urgency, status, notes } = req.body || {};
  if (status !== undefined)  status  = normalizeStatus(status);
  if (urgency !== undefined) urgency = normalizeUrgency(urgency);
  if (eye    !== undefined)  eye     = await normalizeEyeAsync(eye);

  const { rows } = await query(
    `UPDATE surgeries
        SET patient_id   = COALESCE($2, patient_id),
            service_id   = COALESCE($3, service_id),
            doctor_id    = COALESCE($4, doctor_id),
            scheduled_at = COALESCE($5, scheduled_at),
            eye          = COALESCE($6, eye),
            urgency      = COALESCE($7, urgency),
            status       = COALESCE($8, status),
            notes        = COALESCE($9, notes)
      WHERE id = $1
  RETURNING *, 60 AS duration_minutes`,
    [id, patient_id, service_id, doctor_id, scheduled_at, eye, urgency, status, notes]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// DELETE /surgeries/:id
router.delete('/:id', async (req, res) => {
  await query('DELETE FROM surgeries WHERE id=$1', [req.params.id]);
  res.json({ ok: true });
});

export default router;
