// server/src/routes/reports.js
import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/* ---------- Revenue: Daily / Monthly / Yearly ---------- */
router.get('/revenue/daily', async (_req, res) => {
  const { rows } = await query(`
    SELECT to_char(date::date,'YYYY-MM-DD') AS day,
           SUM(net_amount)::numeric(12,2)  AS revenue
      FROM bills
  GROUP BY day
  ORDER BY day DESC
     LIMIT 60`);
  res.json(rows);
});

router.get('/revenue/monthly', async (_req, res) => {
  const { rows } = await query(`
    SELECT to_char(date,'YYYY-MM') AS month,
           SUM(net_amount)::numeric(12,2) AS revenue
      FROM bills
  GROUP BY month
  ORDER BY month DESC
     LIMIT 24`);
  res.json(rows);
});

router.get('/revenue/yearly', async (_req, res) => {
  const { rows } = await query(`
    SELECT to_char(date,'YYYY') AS year,
           SUM(net_amount)::numeric(12,2) AS revenue
      FROM bills
  GROUP BY year
  ORDER BY year DESC
     LIMIT 10`);
  res.json(rows);
});


/* ------------------ Receivables (list) ------------------ */
// Supports: ?date=YYYY-MM-DD  OR  ?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get('/receivables', async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 50), 200);
  const { date, from, to } = req.query;

  const params = [];
  let whereBills = '';
  if (from && to) { params.push(from, to); whereBills = `WHERE b.date::date BETWEEN $1 AND $2`; }
  else if (date)  { params.push(date);     whereBills = `WHERE b.date::date = $1`; }

  const { rows } = await query(
    `
    WITH bill_totals AS (
      SELECT b.patient_id, SUM(b.net_amount) AS bill_sum
        FROM bills b
        ${whereBills}
      GROUP BY b.patient_id
    ),
    pay_totals AS (
      SELECT b.patient_id, SUM(p.amount) AS pay_sum
        FROM bills b
        JOIN payments p ON p.bill_id = b.id
        ${whereBills}
      GROUP BY b.patient_id
    ),
    agg AS (
      SELECT bt.patient_id, bt.bill_sum, COALESCE(pt.pay_sum,0) AS pay_sum
        FROM bill_totals bt
        LEFT JOIN pay_totals pt ON pt.patient_id = bt.patient_id
    )
    SELECT pt.patient_id, pt.name, pt.mobile,
           (a.bill_sum - a.pay_sum)::numeric(12,2) AS balance
      FROM agg a
      JOIN patients pt ON pt.patient_id = a.patient_id
     WHERE (a.bill_sum - a.pay_sum) > 0
  ORDER BY balance DESC
     LIMIT $${params.length + 1}
    `,
    [...params, limit]
  );
  res.json(rows);
});

/* ------------------ Receivables (summary number) ------------------ */
router.get('/receivables/summary', async (req, res) => {
  const { date, from, to } = req.query;

  if (from && to) {
    const { rows } = await query(
      `
      WITH bill_totals AS (
        SELECT SUM(net_amount) AS bill_sum FROM bills
         WHERE date::date BETWEEN $1 AND $2
      ),
      pay_totals AS (
        SELECT SUM(amount) AS pay_sum
          FROM payments p
          JOIN bills b ON b.id = p.bill_id
         WHERE b.date::date BETWEEN $1 AND $2
      )
      SELECT (COALESCE(bt.bill_sum,0) - COALESCE(pt.pay_sum,0))::numeric(12,2) AS total
        FROM bill_totals bt, pay_totals pt
      `,
      [from, to]
    );
    return res.json(rows[0] || { total: 0 });
  }

  if (date) {
    const { rows } = await query(
      `
      WITH bill_totals AS (
        SELECT SUM(b.net_amount) AS bill_sum FROM bills b WHERE b.date::date = $1
      ),
      pay_totals AS (
        SELECT SUM(p.amount) AS pay_sum FROM bills b
        JOIN payments p ON p.bill_id = b.id
        WHERE b.date::date = $1
      )
      SELECT (COALESCE(bt.bill_sum,0) - COALESCE(pt.pay_sum,0))::numeric(12,2) AS total
        FROM bill_totals bt, pay_totals pt
      `,
      [date]
    );
    return res.json(rows[0] || { total: 0 });
  }

  const { rows } = await query(
    `SELECT (
       COALESCE((SELECT SUM(net_amount) FROM bills),0)
       - COALESCE((SELECT SUM(amount) FROM payments),0)
     )::numeric(12,2) AS total`
  );
  res.json(rows[0] || { total: 0 });
});

export default router;

