import express from 'express';
import { query } from '../db.js';

const router = express.Router();

/**
 * GET /dashboard?date=YYYY-MM-DD
 * Returns: { date, gross, discount, net, rows: [...] }
 */
router.get('/', async (req, res) => {
  const day = req.query.date; // 'YYYY-MM-DD'
  if(!day) return res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });

  // tiles
  const totals = (await query(
    `
    SELECT
      COALESCE(SUM(total_amount),0)::numeric(12,2)   AS gross,
      COALESCE(SUM(discount_amount),0)::numeric(12,2) AS discount,
      COALESCE(SUM(net_amount),0)::numeric(12,2)     AS net
    FROM bills
    WHERE date::date = $1
    `,
    [day]
  )).rows[0] || {gross:0,discount:0,net:0};

  // rows (editable lines)
  const { rows } = await query(
    `
    SELECT b.id AS bill_id, b.bill_no, p.patient_id, p.name,
           i.id AS item_id, i.description, i.qty, i.rate, i.discount_pct,
           i.amount, i.discount_amount, i.total
      FROM bills b
      JOIN bill_items i ON i.bill_id = b.id
      JOIN patients  p ON p.patient_id = b.patient_id
     WHERE b.date::date = $1
  ORDER BY b.id DESC, i.id
    `,
    [day]
  );

  res.json({ date: day, ...totals, rows });
});

export default router;
