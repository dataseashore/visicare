import express from 'express';
import dayjs from 'dayjs';
import path from 'path';
import { query } from '../db.js';
import { streamBillPDF } from '../pdf/bill.js';

const router = express.Router();

async function nextBillNo() {
  const today = dayjs().format('YYMMDD');
  const { rows } = await query("SELECT COUNT(*)::int as c FROM bills WHERE to_char(date,'YYMMDD')=$1", [today]);
  const seq = (rows[0].c + 1).toString().padStart(3,'0');
  return `VSH/${today}/${seq}`;
}

router.post('/', async (req, res) => {
  const { patient_id, visit_id=null, items=[], payment={ amount:0, method:'CASH', ref_no:null } } = req.body;
  if (!patient_id || !items.length) return res.status(400).json({ error: 'patient_id & items required' });

  let subtotal = 0, discount_total = 0;
  items.forEach(it => {
    const qty = Number(it.qty||1);
    const rate = Number(it.rate||0);
    const amount = qty * rate;
    const discPct = Number(it.discount_pct||0);
    const discAmt = Math.round(amount * discPct / 100 * 100) / 100;

    subtotal += amount;
    discount_total += discAmt;
  });

  const net = subtotal - discount_total;

  const billNo = await nextBillNo();
  const { rows } = await query(
    `INSERT INTO bills(bill_no, patient_id, visit_id, date,
                       total_amount, tax_amount, discount_amount,
                       net_amount, paid_amount, balance_amount, payment_mode)
     VALUES ($1,$2,$3,now(),$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [billNo, patient_id, visit_id, subtotal, 0, discount_total,
     net, payment.amount||0, Math.max(net - (payment.amount||0),0), payment.method || 'CASH']
  );
  const bill = rows[0];

  for (const it of items) {
    const qty = Number(it.qty||1);
    const rate = Number(it.rate||0);
    const amount = qty * rate;
    const discPct = Number(it.discount_pct||0);
    const discAmt = Math.round(amount * discPct / 100 * 100) / 100;
    const lineTotal = amount - discAmt;

    await query(
      `INSERT INTO bill_items(bill_id, service_id, description, qty, rate,
                              discount_pct, discount_amount,
                              amount, tax_amount, total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [bill.id, it.service_id||null, it.description, qty, rate,
       discPct, discAmt,
       amount, 0, lineTotal]
    );
  }

  if ((payment.amount||0) > 0) {
    await query(`INSERT INTO payments(bill_id, amount, method, ref_no) VALUES ($1,$2,$3,$4)`,
      [bill.id, payment.amount, payment.method||'CASH', payment.ref_no||null]);
  }
  res.json({ bill });
});

router.get('/:id/pdf', async (req, res) => {
  const id = req.params.id;
  const b = await query('SELECT * FROM bills WHERE id=$1', [id]);
  if (!b.rows[0]) return res.status(404).json({ error: 'Bill not found' });
  const bill = b.rows[0];
  const items = (await query('SELECT * FROM bill_items WHERE bill_id=$1', [id])).rows;
  const patient = (await query('SELECT * FROM patients WHERE patient_id=$1', [bill.patient_id])).rows[0];
  const hospital = (await query('SELECT * FROM hospitals LIMIT 1')).rows[0];

  const filename = `bill_${bill.bill_no.replace('/','-')}.pdf`;
  const savePath = path.resolve(process.cwd(), 'exports', 'bills', filename); // auto-save

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=${filename}`);

  await streamBillPDF(res, { hospital, patient, bill, items, saveToPath: savePath });
});

export default router;
