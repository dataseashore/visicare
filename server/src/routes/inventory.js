// server/src/routes/inventory.js
import express from 'express';
import multer from 'multer';
import xlsx from 'xlsx';
import { query } from '../db.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

/* ---------- LIST ---------- */
/* GET /inventory/items?all=1&location=OPD */
router.get('/items', async (req, res) => {
  const all = String(req.query.all || '').toLowerCase() === '1';
  const location = req.query.location || null;
  const whereParts = [];
  if (!all) whereParts.push('is_active = true');
  if (location) whereParts.push('coalesce(location, \'OPD\') = $1');
  const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

  const params = [];
  if (where.includes('$1')) params.push(location);

  const { rows } = await query(
    `SELECT id, sku, name, unit, unit_cost, gst_pct, min_level, qty_on_hand, is_active, expiry_date, location
       FROM inventory_items
       ${where}
       ORDER BY name`,
    params
  );
  res.json(rows);
});

/* ---------- CREATE / UPSERT ---------- */
/* POST /inventory/items  (upserts by sku) */
router.post('/items', async (req,res)=>{
  const {
    sku, name, unit='pcs', unit_cost=0, gst_pct=0, min_level=0, qty_on_hand=0,
    expiry_date=null, location=null
  } = req.body;
if (!expiry_date) expiry_date = null;
  const { rows } = await query(
    `INSERT INTO inventory_items (sku,name,unit,unit_cost,gst_pct,min_level,qty_on_hand,expiry_date,location)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (sku) DO UPDATE
       SET name=EXCLUDED.name,
           unit=EXCLUDED.unit,
           unit_cost=EXCLUDED.unit_cost,
           gst_pct=EXCLUDED.gst_pct,
           min_level=EXCLUDED.min_level,
           qty_on_hand=EXCLUDED.qty_on_hand,
           expiry_date=EXCLUDED.expiry_date,
           location=EXCLUDED.location,
           is_active=true
     RETURNING *`,
    [sku, name, unit, unit_cost, gst_pct, min_level, qty_on_hand, expiry_date, location]
  );
  res.json(rows[0]);
});

/* ---------- UPDATE ---------- */
router.put('/items/:id', async (req,res)=>{
  const { id } = req.params;
  const { name, unit, unit_cost, gst_pct, min_level, qty_on_hand, expiry_date } = req.body;

  const { rows } = await query(
    `UPDATE inventory_items SET
       name        = COALESCE($2,name),
       unit        = COALESCE($3,unit),
       unit_cost   = COALESCE($4,unit_cost),
       gst_pct     = COALESCE($5,gst_pct),
       min_level   = COALESCE($6,min_level),
       qty_on_hand = COALESCE($7,qty_on_hand),
       expiry_date = COALESCE($8,expiry_date)
     WHERE id=$1
     RETURNING *`,
    [id, name, unit, unit_cost, gst_pct, min_level, qty_on_hand, expiry_date]
  );
  if (!rows[0]) return res.status(404).json({ error:'Not found' });
  res.json(rows[0]);
});

/* ---------- ENABLE / DISABLE ---------- */
router.patch('/items/:id/status', async (req,res)=>{
  const { id } = req.params;
  const { is_active } = req.body;
  const { rows } = await query(
    `UPDATE inventory_items SET is_active=$2 WHERE id=$1 RETURNING *`,
    [id, !!is_active]
  );
  if (!rows[0]) return res.status(404).json({ error:'Not found' });
  res.json(rows[0]);
});

/* ---------- DELETE (safe) ---------- */
router.delete('/items/:id', async (req,res)=>{
  const { id } = req.params;
  const dep = await query(`SELECT count(*)::int AS c FROM inventory_txns WHERE item_id=$1`, [id]);
  if (dep.rows[0].c > 0) {
    return res.status(409).json({ error: 'Cannot delete: item has transactions. Disable instead.' });
  }
  await query(`DELETE FROM inventory_items WHERE id=$1`, [id]);
  res.json({ ok: true });
});

/* ---------- QUICK STOCK ENTRY ---------- */
router.post('/txns', async (req,res)=>{
  const { item_id, txn_type, qty, unit_cost=0, ref_no=null, notes=null } = req.body;
  if(!item_id || !qty) return res.status(400).json({error:'item_id and qty required'});
  await query(
    `INSERT INTO inventory_txns(item_id, txn_type, qty, unit_cost, ref_no, notes)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [item_id, txn_type, qty, unit_cost, ref_no, notes]
  );
  const sign = txn_type==='OUT' ? -1 : 1;
  await query(`UPDATE inventory_items SET qty_on_hand = qty_on_hand + ($1 * $2) WHERE id=$3`, [sign, qty, item_id]);
  res.json({ ok:true });
});

/* ---------- EXCEL UPLOAD ---------- */
/* columns: sku, name, unit, unit_cost, gst_pct, min_level, qty_on_hand, location, expiry_date */
router.post('/upload', upload.single('file'), async (req,res)=>{
  const wb = xlsx.read(req.file.buffer, { type:'buffer' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval:null, raw:true });

  for (const r of rows){
    await query(
      `INSERT INTO inventory_items (sku,name,unit,unit_cost,gst_pct,min_level,qty_on_hand,location,expiry_date)
       VALUES ($1,$2,coalesce($3,'pcs'),coalesce($4,0),coalesce($5,0),coalesce($6,0),coalesce($7,0),$8,$9)
       ON CONFLICT (sku) DO UPDATE
         SET name=EXCLUDED.name,
             unit=EXCLUDED.unit,
             unit_cost=EXCLUDED.unit_cost,
             gst_pct=EXCLUDED.gst_pct,
             min_level=EXCLUDED.min_level,
             qty_on_hand=EXCLUDED.qty_on_hand,
             location=EXCLUDED.location,
             expiry_date=EXCLUDED.expiry_date,
             is_active=true`,
      [r.sku, r.name, r.unit, r.unit_cost, r.gst_pct, r.min_level, r.qty_on_hand, r.location, r.expiry_date]
    );
  }
  res.json({ ok:true, imported: rows.length });
});

export default router;
