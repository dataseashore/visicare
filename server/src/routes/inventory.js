import express from 'express';
import multer from 'multer';
import xlsx from 'xlsx';
import { query } from '../db.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

/* ---------- LIST ---------- */
/* GET /inventory/items?all=1 to include disabled */
router.get('/items', async (req, res) => {
  const all = String(req.query.all || '').toLowerCase() === '1';
  const where = all ? '' : 'WHERE is_active = true';
  const { rows } = await query(
    `SELECT id, sku, name, unit, unit_cost, gst_pct, min_level, qty_on_hand, is_active
       FROM inventory_items
       ${where}
       ORDER BY name`
  );
  res.json(rows);
});

/* ---------- CREATE (already added earlier) ---------- */
/* POST /inventory/items  (upserts by sku) */
router.post('/items', async (req,res)=>{
  const {
    sku, name, unit='pcs', unit_cost=0, gst_pct=0, min_level=0, qty_on_hand=0
  } = req.body;

  const { rows } = await query(
    `INSERT INTO inventory_items (sku,name,unit,unit_cost,gst_pct,min_level,qty_on_hand)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     ON CONFLICT (sku) DO UPDATE
       SET name=EXCLUDED.name,
           unit=EXCLUDED.unit,
           unit_cost=EXCLUDED.unit_cost,
           gst_pct=EXCLUDED.gst_pct,
           min_level=EXCLUDED.min_level,
           qty_on_hand=EXCLUDED.qty_on_hand,
           is_active=true
     RETURNING *`,
    [sku, name, unit, unit_cost, gst_pct, min_level, qty_on_hand]
  );
  res.json(rows[0]);
});

/* ---------- UPDATE ---------- */
router.put('/items/:id', async (req,res)=>{
  const { id } = req.params;
  const { name, unit, unit_cost, gst_pct, min_level, qty_on_hand } = req.body;

  const { rows } = await query(
    `UPDATE inventory_items SET
       name        = COALESCE($2,name),
       unit        = COALESCE($3,unit),
       unit_cost   = COALESCE($4,unit_cost),
       gst_pct     = COALESCE($5,gst_pct),
       min_level   = COALESCE($6,min_level),
       qty_on_hand = COALESCE($7,qty_on_hand)
     WHERE id=$1
     RETURNING *`,
    [id, name, unit, unit_cost, gst_pct, min_level, qty_on_hand]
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

/* ---------- QUICK STOCK ENTRY (kept as before) ---------- */
router.post('/txns', async (req,res)=>{
  const { item_id, txn_type, qty, unit_cost=0, ref_no=null, notes=null } = req.body;
  if(!item_id || !qty) return res.status(400).json({error:'item_id and qty required'});
  await query(
    `INSERT INTO inventory_txns(item_id, txn_type, qty, unit_cost, ref_no, notes)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [item_id, txn_type, qty, unit_cost, ref_no, notes]
  );
  // apply to on hand
  const sign = txn_type==='OUT' ? -1 : 1;
  await query(`UPDATE inventory_items SET qty_on_hand = qty_on_hand + ($1 * $2) WHERE id=$3`, [sign, qty, item_id]);
  res.json({ ok:true });
});

/* ---------- EXCEL UPLOAD (kept as before) ---------- */
router.post('/upload', upload.single('file'), async (req,res)=>{
  const wb = xlsx.read(req.file.buffer, { type:'buffer' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval:null, raw:true });

  for (const r of rows){
    await query(
      `INSERT INTO inventory_items (sku,name,unit,unit_cost,gst_pct,min_level,qty_on_hand)
       VALUES ($1,$2,coalesce($3,'pcs'),coalesce($4,0),coalesce($5,0),coalesce($6,0),coalesce($7,0))
       ON CONFLICT (sku) DO UPDATE
         SET name=EXCLUDED.name,
             unit=EXCLUDED.unit,
             unit_cost=EXCLUDED.unit_cost,
             gst_pct=EXCLUDED.gst_pct,
             min_level=EXCLUDED.min_level,
             qty_on_hand=EXCLUDED.qty_on_hand,
             is_active=true`,
      [r.sku, r.name, r.unit, r.unit_cost, r.gst_pct, r.min_level, r.qty_on_hand]
    );
  }
  res.json({ ok:true, imported: rows.length });
});

export default router;
