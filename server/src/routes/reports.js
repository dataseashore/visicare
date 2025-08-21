import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/* ---------- Revenue: Daily / Monthly / Yearly ---------- */

router.get('/revenue/daily', async (_req, res) => {
  const { rows } = await query(
    `SELECT to_char(date::date,'YYYY-MM-DD') AS day,
            SUM(net_amount)::numeric(12,2)  AS revenue
       FROM bills
   GROUP BY day
   ORDER BY day DESC
   LIMIT 60`
  );
  res.json(rows);
});

router.get('/revenue/monthly', async (_req, res) => {
  const { rows } = await query(
    `SELECT to_char(date,'YYYY-MM') AS month,
            SUM(net_amount)::numeric(12,2) AS revenue
       FROM bills
   GROUP BY month
   ORDER BY month DESC
   LIMIT 24`
  );
  res.json(rows);
});

router.get('/revenue/yearly', async (_req, res) => {
  const { rows } = await query(
    `SELECT to_char(date,'YYYY') AS year,
            SUM(net_amount)::numeric(12,2) AS revenue
       FROM bills
   GROUP BY year
   ORDER BY year DESC
   LIMIT 10`
  );
  res.json(rows);
});

/* ------------------ Receivables ------------------ */
/* List per-patient outstanding */
router.get('/receivables', async (req, res) => {
  const limit = Math.min(Number(req.query.limit||50), 200);
  const { rows } = await query(
    `
    WITH agg AS (
      SELECT b.patient_id,
             COALESCE(SUM(b.net_amount),0)    AS bill_sum,
             COALESCE(SUM(p.amount),0)        AS pay_sum
        FROM bills b
        LEFT JOIN payments p ON p.bill_id = b.id
    GROUP BY b.patient_id
    )
    SELECT pt.patient_id, pt.name, pt.mobile,
           (a.bill_sum - a.pay_sum)::numeric(12,2) AS balance
      FROM agg a
      JOIN patients pt ON pt.patient_id = a.patient_id
     WHERE (a.bill_sum - a.pay_sum) > 0
  ORDER BY balance DESC
     LIMIT $1
    `,
    [limit]
  );
  res.json(rows);
});

/* One-number summary for tiles */
router.get('/receivables/summary', async (_req, res) => {
  const { rows } = await query(
    `
    SELECT (COALESCE(SUM(b.net_amount),0) - COALESCE(SUM(p.amount),0))::numeric(12,2) AS total
      FROM bills b
      LEFT JOIN payments p ON p.bill_id = b.id
    `
  );
  res.json(rows[0] || { total: 0 });
});

export default router;
