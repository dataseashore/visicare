// server/src/routes/auth.js
import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';

const router = express.Router();
const ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);

// POST /auth/login   (username = phone OR name)
router.post('/login', async (req, res) => {
  const { username = '', password = '' } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }

  try {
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

    // Your client expects a token; the API doesn’t verify it, so return a simple one.
    const token = Buffer.from(`${u.id}:${Date.now()}`).toString('base64');

    res.json({ token, user: { id: u.id, phone: u.phone, name: u.name, role: u.role } });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /auth/bootstrap-admin  -> creates admin/admin123 if absent
router.post('/bootstrap-admin', async (_req, res) => {
  // if an admin exists, do nothing
  const got = await query(`SELECT 1 FROM users WHERE role='admin' LIMIT 1`);
  if (got.rowCount) return res.json({ ok: true, existed: true });

  const hash = await bcrypt.hash('admin123', ROUNDS);
  const { rows } = await query(
    `INSERT INTO users(phone, password_hash, name, role, is_active)
     VALUES (NULL, $1, 'admin', 'admin', true)
     RETURNING id, phone, name, role, is_active, created_at`,
    [hash]
  );
  res.json({ ok: true, created: rows[0] });
});

export default router;
