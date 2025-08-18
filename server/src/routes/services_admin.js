import express from 'express';
import { query } from '../db.js';
const router = express.Router();

/* List services; pass ?category=Procedure and ?all=1 to include inactive */
router.get('/', async (req,res)=>{
  const { category, all } = req.query;
  const params = [];
  const where = [];
  if (category) { params.push(category); where.push(`category=$${params.length}`); }
  if (!all)      { where.push('is_active=true'); }

  const sql = `
    SELECT service_id, code, name, category, rate, sac_code, eye_required, is_active
    FROM services
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY category, name`;
  const { rows } = await query(sql, params);
  res.json(rows);
});

/* Upsert (create or update by code) */
router.post('/', async (req,res)=>{
  const { code, name, category, rate, sac_code=null, eye_required=false } = req.body;
  const { rows } = await query(
    `INSERT INTO services(code,name,category,rate,tax_rate,sac_code,eye_required,is_active)
     VALUES($1,$2,$3,$4,0,$5,$6,true)
     ON CONFLICT (code) DO UPDATE
       SET name=EXCLUDED.name, category=EXCLUDED.category, rate=EXCLUDED.rate,
           sac_code=EXCLUDED.sac_code, eye_required=EXCLUDED.eye_required, is_active=true
     RETURNING *`,
    [code, name, category, rate, sac_code, eye_required]);
  res.json(rows[0]);
});

/* Edit basics for a service */
router.put('/:id', async (req,res)=>{
  const { id } = req.params;
  const { name, rate, sac_code, eye_required, category } = req.body;
  const { rows } = await query(
    `UPDATE services SET
       name=COALESCE($2,name),
       rate=COALESCE($3,rate),
       sac_code=COALESCE($4,sac_code),
       eye_required=COALESCE($5,eye_required),
       category=COALESCE($6,category)
     WHERE service_id=$1 RETURNING *`,
    [id, name, rate, sac_code, eye_required, category]);
  if(!rows[0]) return res.status(404).json({error:'Not found'});
  res.json(rows[0]);
});

/* Enable / Disable explicitly */
router.patch('/:id/status', async (req,res)=>{
  const { id } = req.params;
  const { is_active } = req.body;
  const { rows } = await query(
    `UPDATE services SET is_active=$2 WHERE service_id=$1 RETURNING *`,
    [id, !!is_active]);
  if(!rows[0]) return res.status(404).json({error:'Not found'});
  res.json(rows[0]);
});

/* Delete
   - soft delete (default): sets is_active=false
   - hard delete (?hard=1): removes row if not used in any bill_items
*/
router.delete('/:id', async (req,res)=>{
  const { id } = req.params;
  const hard = String(req.query.hard||'').toLowerCase()==='1' || String(req.query.hard||'').toLowerCase()==='true';

  if (hard) {
    const dep = await query(`SELECT count(*)::int AS c FROM bill_items WHERE service_id=$1`, [id]);
    if (dep.rows[0].c > 0) {
      return res.status(409).json({ error: 'Cannot delete: this procedure is already used in bills. Disable instead.' });
    }
    await query(`DELETE FROM services WHERE service_id=$1`, [id]);
    return res.json({ ok:true, deleted:true });
  }

  await query(`UPDATE services SET is_active=false WHERE service_id=$1`, [id]);
  res.json({ ok:true, deleted:false });
});

export default router;
