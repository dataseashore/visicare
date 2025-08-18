import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';
const router = express.Router();

function sign(user) {
  return jwt.sign({ uid: user.id, role: user.role, name: user.name, phone: user.phone }, process.env.JWT_SECRET, { expiresIn: '2d' });
}

router.post('/login', async (req, res) => {
  const { phone, password } = req.body;
  const { rows } = await query('SELECT * FROM users WHERE phone=$1 AND is_active=true', [phone]);
  if (!rows[0]) return res.status(401).json({ error: 'User not found or inactive' });
  const u = rows[0];
  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: sign(u), user: { id: u.id, name: u.name, phone: u.phone, role: u.role } });
});

// Create first admin if needed
router.post('/bootstrap-admin', async (req, res) => {
  const { name='Admin', phone='9999999999', password='admin123' } = req.body;
  const { rows } = await query('SELECT 1 FROM users LIMIT 1');
  if (rows.length) return res.status(400).json({ error: 'Users already exist' });
  const hash = await bcrypt.hash(password, 10);
  await query('INSERT INTO users(name, phone, password_hash, role) VALUES ($1,$2,$3,$4)', [name, phone, hash, 'admin']);
  res.json({ ok:true, phone, password });
});

export default router;
