import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/**
 * GET /dashboard?date=YYYY-MM-DD
 * Returns: { date, gross, discount, net, rows: [...] }
 */
/**
 * GET /dashboard?date=YYYY-MM-DD
 *  or /dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns: { date|from,to, gross, discount, net, rows: [...] }
 */
router.get('/', async (req, res) => {
  const { date, from, to } = req.query;
  const useRange = from && to;

  if (!useRange && !date) {
    return res.status(400).json({ error: 'Provide either ?date=YYYY-MM-DD or ?from=&to=' });
  }

  const params = [];
  const whereBills = useRange
    ? (params.push(from, to), `WHERE b.date::date BETWEEN $1 AND $2`)
    : (params.push(date),     `WHERE b.date::date = $1`);

  // Tiles
  const totals = (await query(
    `
    SELECT
      COALESCE(SUM(b.total_amount),0)::numeric(12,2)   AS gross,
      COALESCE(SUM(b.discount_amount),0)::numeric(12,2) AS discount,
      COALESCE(SUM(b.net_amount),0)::numeric(12,2)     AS net
      FROM bills b
      ${whereBills}
    `,
    params
  )).rows[0] || { gross: 0, discount: 0, net: 0 };

  // Patients table (editable rows) – include bill_date so multi-day views make sense
  const rows = (await query(
    `
    SELECT b.id AS bill_id,
           b.bill_no,
           to_char(b.date::date,'YYYY-MM-DD') AS bill_date,
           p.patient_id, p.name,
           i.id AS item_id, i.description, i.qty, i.rate, i.discount_pct,
           i.amount, i.discount_amount, i.total
      FROM bills b
      JOIN bill_items i ON i.bill_id = b.id
      JOIN patients  p ON p.patient_id = b.patient_id
      ${whereBills}
  ORDER BY b.date DESC, b.id DESC, i.id
    `,
    params
  )).rows;

  res.json({ ...(useRange ? { from, to } : { date }), ...totals, rows });
});

// server/src/routes/dashboard.js


/**
 * GET /dashboard/summary?date=YYYY-MM-DD
 * Returns a single object with all stats for the header.
 */
router.get('/summary', async (req, res) => {
  const day = req.query.date;
  if (!day) {
    return res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });
  }

  // This single, optimized query gets all stats in one go.
  const { rows } = await query(
    `
    SELECT
      (SELECT COUNT(DISTINCT patient_id) FROM visits WHERE visit_date::date = $1) AS patients_today,
      (SELECT COUNT(*) FROM surgeries WHERE scheduled_at::date = $1) AS surgeries_scheduled,
      (SELECT COUNT(*) FROM appointments WHERE scheduled_at::date = $1) AS appointments_total,
      (SELECT COUNT(*) FROM appointments WHERE scheduled_at::date = $1 AND status = 'SCHEDULED') AS patients_pending
    `,
    [day]
  );

  res.json(rows[0] || {
    patients_today: 0,
    surgeries_scheduled: 0,
    appointments_total: 0,
    patients_pending: 0,
  });
});


/* ... keep your other existing routes in this file ... */
export default router;
