import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/revenue/daily', async (req,res)=>{
  const { rows } = await query(
    `SELECT to_char(date::date,'YYYY-MM-DD') as day,
            sum(net_amount)::numeric(12,2) as revenue
     FROM bills
     GROUP BY 1 ORDER BY 1 DESC LIMIT 60`);
  res.json(rows);
});

router.get('/revenue/monthly', async (req,res)=>{
  const { rows } = await query(
    `SELECT to_char(date_trunc('month',date),'YYYY-MM') as month,
            sum(net_amount)::numeric(12,2) as revenue
     FROM bills
     GROUP BY 1 ORDER BY 1 DESC LIMIT 24`);
  res.json(rows);
});

router.get('/revenue/yearly', async (_req,res)=>{
  const { rows } = await query(
    `SELECT to_char(date_trunc('year',date),'YYYY') as year,
            sum(net_amount)::numeric(12,2) as revenue
     FROM bills
     GROUP BY 1 ORDER BY 1 DESC LIMIT 10`);
  res.json(rows);
});

/* Receivables: outstanding by patient */
router.get('/receivables', async (_req,res)=>{
  const { rows } = await query(
    `SELECT p.patient_id, p.name, p.mobile,
            sum(b.balance_amount)::numeric(12,2) as balance
     FROM bills b
     JOIN patients p ON p.patient_id=b.patient_id
     WHERE b.balance_amount > 0
     GROUP BY 1,2,3
     ORDER BY balance DESC`);
  res.json(rows);
});

export default router;
