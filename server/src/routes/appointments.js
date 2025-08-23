// server/src/routes/appointments.js
import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/** Discover which timestamp columns exist on appointments */
async function getApptMeta() {
  const { rows } = await query(`
    SELECT column_name
      FROM information_schema.columns
     WHERE table_schema='public' AND table_name='appointments'
  `);
  const cols = rows.map(r => r.column_name.toLowerCase());
  const has  = (c) => cols.includes(c.toLowerCase());

  // Choose a canonical timestamp expression for SELECT/filters
  let tsExpr = 'a.created_at';
  if (has('scheduled_at'))            tsExpr = 'a.scheduled_at';
  else if (has('appointment_at'))     tsExpr = 'a.appointment_at';
  else if (has('date_time'))          tsExpr = 'a.date_time';
  else if (has('appointment_date') && has('appointment_time'))
    tsExpr = '(a.appointment_date::timestamp + a.appointment_time)';

  return { has, tsExpr };
}

/** GET /appointments?from=&to=&doctor_id= */

/*router.get('/', async (req, res) => {
  const { from, to, doctor_id } = req.query;
  const { tsExpr } = await getApptMeta();

  const params = [];
  const where = [];
  if (from)      { params.push(from);      where.push(`${tsExpr} >= $${params.length}::timestamptz`); }
  if (to)        { params.push(to);        where.push(`${tsExpr} <= $${params.length}::timestamptz`); }
  if (doctor_id) { params.push(doctor_id); where.push(`a.doctor_id = $${params.length}::int`); }

  const sql = `
    SELECT a.*,
           ${tsExpr} AS scheduled_at,
           p.name AS patient_name,
           d.name AS doctor_name
      FROM appointments a
 LEFT JOIN patients p ON p.patient_id = a.patient_id
 LEFT JOIN doctors  d ON d.id = a.doctor_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
  ORDER BY ${tsExpr} ASC NULLS LAST, a.id DESC
  `;
  const { rows } = await query(sql, params);
  res.json(rows);
});*/
// server/src/routes/appointments.js

/** GET /appointments?from=&to=&date=&doctor_id= */ // Add date to the comment
router.get('/', async (req, res) => {
  // Add 'date' to the destructuring
  const { from, to, date, doctor_id } = req.query;
  const { tsExpr } = await getApptMeta();

  const params = [];
  const where = [];

  // Add this 'if' block to handle the 'date' parameter
  if (date) {
    params.push(date);
    where.push(`${tsExpr}::date = $${params.length}::date`);
  } else {
    // Keep the original 'from' and 'to' logic for other uses
    if (from) { params.push(from); where.push(`${tsExpr} >= $${params.length}::timestamptz`); }
    if (to)   { params.push(to);   where.push(`${tsExpr} <= $${params.length}::timestamptz`); }
  }

  if (doctor_id) { params.push(doctor_id); where.push(`a.doctor_id = $${params.length}::int`); }

  const sql = `
    SELECT a.*,
           ${tsExpr} AS scheduled_at,
           p.name AS patient_name,
           d.name AS doctor_name
      FROM appointments a
 LEFT JOIN patients p ON p.patient_id = a.patient_id
 LEFT JOIN doctors  d ON d.id = a.doctor_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
  ORDER BY ${tsExpr} ASC NULLS LAST, a.id DESC
  `;
  const { rows } = await query(sql, params);
  res.json(rows);
});
/** POST /appointments
 * Body: { patient_id, doctor_id, scheduled_at, duration_minutes?, reason?, status? }
 * Also fills appointment_date/time when those columns exist.
 */
router.post('/', async (req, res) => {
  const { has } = await getApptMeta();
  const {
    patient_id, doctor_id, scheduled_at,
    duration_minutes = 15, reason = null, status = 'SCHEDULED'
  } = req.body || {};

  if (!patient_id || !doctor_id || !scheduled_at) {
    return res.status(400).json({ error: 'patient_id, doctor_id, scheduled_at required' });
  }

  const d = scheduled_at.slice(0, 10);           // YYYY-MM-DD
  const t = (scheduled_at.slice(11, 16) || '00:00') + ':00'; // HH:MM:SS

  const fields = ['patient_id','doctor_id'];
  const casts  = ['::text','::int'];
  const vals   = [patient_id, doctor_id];

  if (has('scheduled_at'))    { fields.push('scheduled_at');    casts.push('::timestamptz'); vals.push(scheduled_at); }
  if (has('appointment_at'))  { fields.push('appointment_at');  casts.push('::timestamptz'); vals.push(scheduled_at); }
  if (has('date_time'))       { fields.push('date_time');       casts.push('::timestamptz'); vals.push(scheduled_at); }
  if (has('appointment_date')){ fields.push('appointment_date');casts.push('::date');        vals.push(d); }
  if (has('appointment_time')){ fields.push('appointment_time');casts.push('::time');        vals.push(t); }

  if (has('duration_minutes')){ fields.push('duration_minutes');casts.push('::int');         vals.push(duration_minutes); }
  if (has('reason'))          { fields.push('reason');          casts.push('::text');        vals.push(reason); }
  if (has('status'))          { fields.push('status');          casts.push('::text');        vals.push(status); }

  const placeholders = vals.map((_,i)=>`$${i+1}${casts[i]}`).join(', ');
  const sql = `INSERT INTO appointments(${fields.join(',')}) VALUES(${placeholders}) RETURNING *`;

  const { rows } = await query(sql, vals);
  res.json(rows[0]);
});

/** PUT /appointments/:id — keeps columns in sync */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { has } = await getApptMeta();
  const { patient_id, doctor_id, scheduled_at, appointment_date, appointment_time, duration_minutes, reason, status } = req.body || {};

  const sets = [];
  const vals = [];
  const casts = [];
  const push = (v,c) => { vals.push(v); casts.push(c); return `$${vals.length}${c}`; };

  if (patient_id !== undefined)  sets.push(`patient_id = ${push(patient_id,'::text')}`);
  if (doctor_id  !== undefined)  sets.push(`doctor_id  = ${push(doctor_id,'::int')}`);
  if (has('reason') && reason !== undefined) sets.push(`reason = ${push(reason,'::text')}`);
  if (has('status') && status !== undefined) sets.push(`status = ${push(status,'::text')}`);
  if (has('duration_minutes') && duration_minutes !== undefined) sets.push(`duration_minutes = ${push(duration_minutes,'::int')}`);

  // If scheduled_at provided, update all representations
  if (scheduled_at !== undefined) {
    const d = scheduled_at.slice(0,10);
    const t = (scheduled_at.slice(11,16) || '00:00') + ':00';
    if (has('scheduled_at'))     sets.push(`scheduled_at    = ${push(scheduled_at,'::timestamptz')}`);
    if (has('appointment_at'))   sets.push(`appointment_at  = ${push(scheduled_at,'::timestamptz')}`);
    if (has('date_time'))        sets.push(`date_time       = ${push(scheduled_at,'::timestamptz')}`);
    if (has('appointment_date')) sets.push(`appointment_date= ${push(d,'::date')}`);
    if (has('appointment_time')) sets.push(`appointment_time= ${push(t,'::time')}`);
  } else {
    // Or if legacy fields provided, keep scheduled_at in sync
    if (appointment_date !== undefined && has('appointment_date')) sets.push(`appointment_date = ${push(appointment_date,'::date')}`);
    if (appointment_time !== undefined && has('appointment_time')) sets.push(`appointment_time = ${push(appointment_time,'::time')}`);
    if (has('scheduled_at') && (appointment_date !== undefined || appointment_time !== undefined)) {
      // Re-compose scheduled_at from date+time (missing parts default)
      const d = (appointment_date || '1970-01-01');
      const t = (appointment_time || '00:00:00');
      sets.push(`scheduled_at = ( ${push(`${d}T${t}`,'::timestamptz')} )`);
    }
  }

  if (!sets.length) return res.status(400).json({ error: 'No updatable fields' });

  vals.push(id);
  const sql = `UPDATE appointments a SET ${sets.join(', ')} WHERE a.id = $${vals.length} RETURNING *`;
  const { rows } = await query(sql, vals);
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

/** DELETE /appointments/:id */
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM appointments WHERE id=$1', [id]);
  res.json({ ok: true });
});

export default router;
