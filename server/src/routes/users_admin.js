import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';

const router = express.Router();
const ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);

// Strip secrets before returning to client
function scrub(u){
  if (!u) return u;
  const { password_hash, ...rest } = u;
  return rest;
}

/* List all users (minimal fields) */
router.get('/', async (req,res)=>{
  const { rows } = await query(
    `SELECT id, phone, name, role, is_active, created_at
       FROM users
      ORDER BY created_at DESC`);
  res.json(rows);
});

/* Create a user */
router.post('/', async (req,res)=>{
  const { phone, name='', role='staff', password } = req.body || {};
  if(!phone || !password) return res.status(400).json({ error:'phone and password are required' });

  // unique phone check
  const existing = await query(`SELECT 1 FROM users WHERE phone=$1`, [phone]);
  if (existing.rowCount) return res.status(409).json({ error:'Phone already exists' });

  const hash = await bcrypt.hash(password, ROUNDS);
  const { rows } = await query(
    `INSERT INTO users(phone, password_hash, name, role, is_active)
     VALUES ($1,$2,$3,$4,true)
     RETURNING id, phone, name, role, is_active, created_at`,
    [phone, hash, name, role]
  );
  res.json(rows[0]);
});

/* Update profile (phone/name/role) */
router.put('/:id', async (req,res)=>{
  const { id } = req.params;
  const { phone, name, role } = req.body || {};
  // prevent phone collision
  if (phone){
    const chk = await query(`SELECT id FROM users WHERE phone=$1 AND id<>$2`, [phone, id]);
    if (chk.rowCount) return res.status(409).json({ error:'Phone already in use' });
  }
  const { rows } = await query(
    `UPDATE users SET
        phone = COALESCE($2, phone),
        name  = COALESCE($3, name),
        role  = COALESCE($4, role)
     WHERE id=$1
     RETURNING id, phone, name, role, is_active, created_at`,
    [id, phone, name, role]
  );
  if(!rows[0]) return res.status(404).json({ error:'Not found' });
  res.json(rows[0]);
});

/* Enable / Disable */
router.patch('/:id/status', async (req,res)=>{
  const { id } = req.params;
  const { is_active } = req.body || {};
  // optional: prevent disabling your own account if auth middleware sets req.user
  if (req.user && String(req.user.id) === String(id) && is_active === false){
    return res.status(400).json({ error:'Cannot disable your own account' });
  }
  const { rows } = await query(
    `UPDATE users SET is_active=$2 WHERE id=$1
     RETURNING id, phone, name, role, is_active, created_at`,
    [id, !!is_active]
  );
  if(!rows[0]) return res.status(404).json({ error:'Not found' });
  res.json(rows[0]);
});

/* Reset password */
router.post('/:id/reset-password', async (req,res)=>{
  const { id } = req.params;
  const { password } = req.body || {};
  if(!password) return res.status(400).json({ error:'password required' });

  const hash = await bcrypt.hash(password, ROUNDS);
  const { rows } = await query(
    `UPDATE users SET password_hash=$2 WHERE id=$1
     RETURNING id, phone, name, role, is_active, created_at`,
    [id, hash]
  );
  if(!rows[0]) return res.status(404).json({ error:'Not found' });
  res.json(rows[0]);
});

/* Optional: delete user (guard against deleting yourself) */
router.delete('/:id', async (req,res)=>{
  const { id } = req.params;
  if (req.user && String(req.user.id) === String(id)){
    return res.status(400).json({ error:'Cannot delete your own account' });
  }
  await query(`DELETE FROM users WHERE id=$1`, [id]);
  res.json({ ok:true });
});

export default router;
