import 'dotenv/config';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/db.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();
const publicRoles = new Set(['customer', 'restaurant', 'rider']);
const findUserByEmail = db.prepare(`
  SELECT id, name, email, password_hash, role FROM users WHERE email = ?
`);
const findPublicUserById = db.prepare(`
  SELECT id, name, email, role, created_at FROM users WHERE id = ?
`);
const createUser = db.prepare(`
  INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)
`);

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set before issuing authentication tokens.');
  }

  return jwt.sign(
    { email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn: '7d' },
  );
}

router.post('/register', async (req, res, next) => {
  const { name, email, password, role = 'customer' } = req.body || {};
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedName || !normalizedEmail || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Name, a valid email, and a password of at least 8 characters are required.' });
  }

  if (!publicRoles.has(role)) {
    return res.status(400).json({ message: 'Choose a valid public account role.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = createUser.run(normalizedName, normalizedEmail, passwordHash, role);
    const user = findPublicUserById.get(result.lastInsertRowid);
    return res.status(201).json({ user, token: createToken(user) });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedEmail || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = findUserByEmail.get(normalizedEmail);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    const publicUser = findPublicUserById.get(user.id);
    return res.json({ user: publicUser, token: createToken(publicUser) });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', authenticateToken, (req, res) => {
  const user = findPublicUserById.get(req.user.id);
  if (!user) {
    return res.status(401).json({ message: 'Account no longer exists.' });
  }
  return res.json({ user });
});

export default router;
