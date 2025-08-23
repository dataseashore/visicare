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
/* CREATE user: name + password REQUIRED; phone optional (stored as NULL if blank) */
router.post('/', async (req, res) => {
  let { name = '', role = 'staff', password = '', phone = null } = req.body || {};

  if (!name || !password) {
    return res.status(400).json({ error: 'name and password are required' });
  }

  // normalize phone: empty string => NULL
  if (phone !== null && String(phone).trim() === '') phone = null;

  const hash = await bcrypt.hash(password, ROUNDS);

  const { rows } = await query(
    `INSERT INTO users (phone, password_hash, name, role, is_active)
     VALUES ($1, $2, $3, $4, true)
     RETURNING id, phone, name, role, is_active, created_at`,
    [phone, hash, name, role]
  );

  // no temp password anymore (password mandatory)
  res.json(rows[0]);
});

/* UPDATE user: name/role only (no phone field in Settings) */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name = '', role = 'staff' } = req.body || {};

  if (!name) return res.status(400).json({ error: 'name is required' });

  const { rows } = await query(
    `UPDATE users SET name = $1, role = $2 WHERE id = $3
     RETURNING id, phone, name, role, is_active, created_at`,
    [name, role, id]
  );

  res.json(rows[0] || {});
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

// POST /admin/login  -> accepts phone OR username (name) + password
router.post('/login', async (req, res) => {
  const { username = '', password = '' } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }

  try {
    // Match by phone OR by name (case-insensitive); only active users
    const { rows } = await query(
      `SELECT id, phone, name, role, is_active, password_hash
         FROM users
        WHERE is_active = true
          AND (phone = $1 OR lower(name) = lower($1))
        LIMIT 1`,
      [username]
    );
    const u = rows[0];
    if (!u) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, u.password_hash || '');
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    // Return a minimal user object (no password hash). If you later add JWT, issue it here.
    res.json({ user: { id: u.id, phone: u.phone, name: u.name, role: u.role } });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
