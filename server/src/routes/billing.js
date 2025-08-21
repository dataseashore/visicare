import express from 'express';
import dayjs from 'dayjs';
import path from 'path';
import fs from 'fs';
import { query } from '../db.js';
import { streamBillPDF } from '../pdf/bill.js';

const router = express.Router();

async function nextBillNo() {
  const today = dayjs().format('YYMMDD');
  const { rows } = await query(
    "SELECT COUNT(*)::int as c FROM bills WHERE to_char(date,'YYMMDD')=$1",
    [today]
  );
  const seq = (rows[0].c + 1).toString().padStart(3, '0');
  return `VSH/${today}/${seq}`;
}

/** Recalculate a bill's header totals from its items */
async function recalcBill(billId) {
  const { rows: items } = await query(
    `SELECT qty, rate, discount_amount, total FROM bill_items WHERE bill_id=$1`,
    [billId]
  );
  let subtotal = 0;
  let discount_total = 0;
  let net = 0;
  for (const it of items) {
    const amount = Number(it.qty) * Number(it.rate);
    subtotal += amount;
    discount_total += Number(it.discount_amount || 0);
    net += Number(it.total || 0);
  }

  const bill = (await query(
    `SELECT paid_amount FROM bills WHERE id=$1`,
    [billId]
  )).rows[0] || { paid_amount: 0 };

  const paid = Number(bill.paid_amount || 0);
  const balance = Math.max(net - paid, 0);

  await query(
    `UPDATE bills
       SET total_amount=$1, tax_amount=$2, discount_amount=$3,
           net_amount=$4, balance_amount=$5
     WHERE id=$6`,
    [subtotal, 0, discount_total, net, balance, billId]
  );
}

/** Patient outstanding */
router.get('/outstanding/:patientId', async (req, res) => {
  const pid = req.params.patientId;
  const { rows } = await query(
    `
    SELECT
      COALESCE(SUM(b.net_amount),0) - COALESCE(SUM(p.amount),0) AS outstanding
    FROM bills b
    LEFT JOIN payments p ON p.bill_id = b.id
    WHERE b.patient_id = $1
    `,
    [pid]
  );
  const outstanding = Number(rows?.[0]?.outstanding || 0);
  res.json({ outstanding });
});

/** Create bill + auto-deduct inventory (transactional) */
router.post('/', async (req, res) => {
  const {
    patient_id,
    visit_id = null,
    items = [],
    payment = { amount: 0, method: 'CASH', ref_no: null }
  } = req.body;

  if (!patient_id || !items.length) {
    return res.status(400).json({ error: 'patient_id & items required' });
  }

  // compute bill totals first
  let subtotal = 0, discount_total = 0;
  items.forEach((it) => {
    const qty = Number(it.qty || 1);
    const rate = Number(it.rate || 0);
    const amount = qty * rate;
    const discPct = Number(it.discount_pct || 0);
    const discAmt = Math.round((amount * discPct) / 100 * 100) / 100;
    subtotal += amount;
    discount_total += discAmt;
  });
  const net = subtotal - discount_total;

  await query('BEGIN');
  try {
    const billNo = await nextBillNo();

    const { rows } = await query(
      `INSERT INTO bills(
          bill_no, patient_id, visit_id, date,
          total_amount, tax_amount, discount_amount,
          net_amount, paid_amount, balance_amount, payment_mode
       )
       VALUES ($1,$2,$3,now(),$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        billNo,
        patient_id,
        visit_id,
        subtotal,
        0,
        discount_total,
        net,
        payment.amount || 0,
        Math.max(net - (payment.amount || 0), 0),
        payment.method || 'CASH'
      ]
    );
    const bill = rows[0];

    // insert items + auto-deduct inventory if a line is tied to inventory
    for (const it of items) {
      const qty = Number(it.qty || 1);
      const rate = Number(it.rate || 0);
      const amount = qty * rate;
      const discPct = Number(it.discount_pct || 0);
      const discAmt = Math.round((amount * discPct) / 100 * 100) / 100;
      const lineTotal = amount - discAmt;

      await query(
        `INSERT INTO bill_items(
            bill_id, service_id, description, qty, rate,
            discount_pct, discount_amount,
            amount, tax_amount, total
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          bill.id,
          it.service_id || null,
          it.description,
          qty,
          rate,
          discPct,
          discAmt,
          amount,
          0,
          lineTotal
        ]
      );

      // -------- inventory auto-deduct (if present) --------
      const invId =
        it.inv_item_id || it.inventory_item_id || it.invId || null;
      const invQty = Number(it.inv_qty ?? it.qty ?? 0);

      if (invId && invQty > 0) {
        // log a transaction
        await query(
          `INSERT INTO inventory_txns(item_id, txn_type, qty, unit_cost, ref_no, notes)
           VALUES ($1,'OUT',$2,$3,$4,$5)`,
          [invId, invQty, rate, bill.bill_no, `Auto-deduct for bill ${bill.bill_no}`]
        );
        // update stock (never below zero)
        await query(
          `UPDATE inventory_items
             SET qty_on_hand = GREATEST(qty_on_hand - $1, 0)
           WHERE id = $2`,
          [invQty, invId]
        );
      }
      // ----------------------------------------------------
    }

    if ((payment.amount || 0) > 0) {
      await query(
        `INSERT INTO payments(bill_id, amount, method, ref_no)
         VALUES ($1,$2,$3,$4)`,
        [bill.id, payment.amount, payment.method || 'CASH', payment.ref_no || null]
      );
    }

    await query('COMMIT');
    res.json({ bill });
  } catch (e) {
    await query('ROLLBACK');
    console.error('Create bill failed:', e);
    res.status(500).json({ error: 'Failed to create bill' });
  }
});

/** Update a single item and re-total */
router.patch('/items/:id', async (req, res) => {
  const itemId = req.params.id;
  const { description, qty, rate, discount_pct } = req.body;

  const { rows: curRows } = await query(
    `SELECT * FROM bill_items WHERE id=$1`,
    [itemId]
  );
  if (!curRows[0]) return res.status(404).json({ error: 'Item not found' });
  const cur = curRows[0];

  const next = {
    description: description ?? cur.description,
    qty: Number(qty ?? cur.qty),
    rate: Number(rate ?? cur.rate),
    discount_pct: Number(discount_pct ?? (cur.discount_pct || 0))
  };

  const amount = next.qty * next.rate;
  const discount_amount = Math.round((amount * next.discount_pct) / 100 * 100) / 100;
  const total = amount - discount_amount;

  await query(
    `UPDATE bill_items
       SET description=$1, qty=$2, rate=$3, discount_pct=$4, discount_amount=$5,
           amount=$6, tax_amount=$7, total=$8
     WHERE id=$9`,
    [
      next.description,
      next.qty,
      next.rate,
      next.discount_pct,
      discount_amount,
      amount,
      0,
      total,
      itemId
    ]
  );

  await recalcBill(cur.bill_id);

  const updated = (await query(
    `SELECT * FROM bill_items WHERE id=$1`,
    [itemId]
  )).rows[0];

  res.json({ item: updated });
});

/** PDF (doctor name + safe path) */
router.get('/:id/pdf', async (req, res) => {
  const id = req.params.id;

  const b = await query('SELECT * FROM bills WHERE id=$1', [id]);
  if (!b.rows[0]) return res.status(404).json({ error: 'Bill not found' });
  const bill = b.rows[0];

  const items  = (await query('SELECT * FROM bill_items WHERE bill_id=$1', [id])).rows;
  const patient = (await query('SELECT * FROM patients WHERE patient_id=$1', [bill.patient_id])).rows[0];
  const hospital = (await query('SELECT * FROM hospitals LIMIT 1')).rows[0];

  // resolve consulting doctor
  let doctorName = null;
  if (bill.visit_id) {
    const r = await query(
      `SELECT d.name
         FROM visits v
         LEFT JOIN doctors d ON d.id = v.doctor_id
        WHERE v.id=$1`,
      [bill.visit_id]
    );
    doctorName = r.rows?.[0]?.name || null;
  }
  if (!doctorName) {
    const r = await query(
      `SELECT d.name
         FROM visits v
         LEFT JOIN doctors d ON d.id = v.doctor_id
        WHERE v.patient_id=$1
        ORDER BY v.id DESC
        LIMIT 1`,
      [bill.patient_id]
    );
    doctorName = r.rows?.[0]?.name || null;
  }
  const doctor = { name: doctorName };

  const safeBillNo = String(bill.bill_no).replace(/[\/\\:*?"<>|]/g, '-');
  const filename = `bill_${safeBillNo}.pdf`;
  const dir = path.resolve(process.cwd(), 'exports', 'bills');
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  const savePath = path.join(dir, filename);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=${filename}`);

  // calculate paid and outstanding
const { rows: payments } = await query(
  `SELECT COALESCE(SUM(amount), 0) as paid FROM payments WHERE bill_id=$1`,
  [bill.id]
);
const paid = Number(payments[0]?.paid || 0);
const outstanding = Math.max(bill.net_amount - paid, 0);

await streamBillPDF(res, {
  hospital,
  patient,
  bill,
  items,
  doctor,
  paid,
  outstanding,
  saveToPath: savePath
});
});
export default router;
