import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

export function authenticate(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'auth required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET); // { id, role, phone }
    return next();
  } catch {
    return res.status(401).json({ error: 'invalid token' });
  }
}

export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'auth required' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'forbidden' });
  return next();
};