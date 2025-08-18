import express from 'express';
import dayjs from 'dayjs';
import { query } from '../db.js';

const router = express.Router();

/**
 * GET /dashboard/summary?date=YYYY-MM-DD
 * Returns:
 * {
 *   date, patients, procedures, revenue,
 *   new_regs, existing_patients
 * }
 */
router.get('/summary', async (req, res) => {
  const d = req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
    ? req.query.date
    : dayjs().format('YYYY-MM-DD');

  // Total visits (all visits today)
  const p = await query(
    `SELECT count(*)::int AS c
       FROM visits
      WHERE visit_date::date = $1`, [d]);

  // New registrations created today
  const nr = await query(
    `SELECT count(*)::int AS c
       FROM patients
      WHERE created_at::date = $1`, [d]);

  // Of today's visitors, how many were already registered before today
  const ex = await query(
    `SELECT count(DISTINCT v.patient_id)::int AS c
       FROM visits v
       JOIN patients p ON p.patient_id = v.patient_id
      WHERE v.visit_date::date = $1
        AND p.created_at::date < $1`, [d]);

  // Scheduled surgeries today
  const s = await query(
    `SELECT count(*)::int AS c
       FROM surgeries
      WHERE scheduled_at::date = $1
        AND status IN ('Scheduled','Completed')`, [d]);

  // Revenue today
  const r = await query(
    `SELECT coalesce(sum(net_amount),0)::numeric(12,2) AS amt
       FROM bills
      WHERE date::date = $1`, [d]);

  res.json({
    date: d,
    patients: p.rows[0]?.c || 0,
    procedures: s.rows[0]?.c || 0,
    revenue: Number(r.rows[0]?.amt || 0),
    new_regs: nr.rows[0]?.c || 0,
    existing_patients: ex.rows[0]?.c || 0
  });
});

export default router;
