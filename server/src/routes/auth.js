import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);

function scrubUser(row) {
  if (!row) return null;
  const { password_hash, ...rest } = row;
  return rest;
}

/** POST /auth/login  { username, password }  (username is case-insensitive)
 *  Also allows phone for backward compatibility.
 */
router.post('/login', async (req, res) => {
  const { username, phone, password } = req.body || {};
  const handle = (username ?? '').trim();
  const phoneInput = (phone ?? '').trim();

  if (!password || (!handle && !phoneInput)) {
    return res.status(400).json({ error: 'username (or phone) and password are required' });
  }

  // Prefer username if provided, else phone. Case-insensitive match on username
  let row;
  if (handle) {
    const { rows } = await query(
      `SELECT * FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1`,
      [handle]
    );
    row = rows[0];
  } else {
    const { rows } = await query(
      `SELECT * FROM users WHERE phone = $1 LIMIT 1`,
      [phoneInput]
    );
    row = rows[0];
  }

  if (!row) return res.status(401).json({ error: 'Invalid credentials' });
  if (!row.is_active) return res.status(403).json({ error: 'User disabled' });

  const ok = await bcrypt.compare(password, row.password_hash || '');
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: row.id, role: row.role, phone: row.phone, username: row.username },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  res.json({ token, user: scrubUser(row) });
});

/** POST /auth/bootstrap-admin
 *  Creates initial admin if none exists. Default username: admin
 */
router.post('/bootstrap-admin', async (_req, res) => {
  const existing = await query(`SELECT id FROM users WHERE role='admin' LIMIT 1`);
  if (existing.rowCount) return res.json({ ok: true, created: false });

  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || 'admin123';
  const hash = await bcrypt.hash(password, ROUNDS);

  const { rows } = await query(
    `INSERT INTO users (username, phone, password_hash, name, role, is_active)
     VALUES ($1,$2,$3,$4,'admin',true)
     RETURNING id, username, phone, name, role, is_active, created_at`,
    ['admin', '9999999999', hash, 'System Admin']
  );

  res.json({ ok: true, created: true, user: rows[0], default_username: 'admin', default_password: password });
});

export default router;
