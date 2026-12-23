import 'dotenv/config';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import db from '../db/db.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { sendOtpEmail } from '../utils/mailer.js';

const router = Router();
const publicRoles = new Set(['customer', 'restaurant', 'rider']);
const findUserByEmail = db.prepare(`
  SELECT id, name, email, password_hash, role, is_verified FROM users WHERE email = ?
`);
const findPublicUserById = db.prepare(`
  SELECT id, name, email, role, is_verified, created_at FROM users WHERE id = ?
`);
const createUser = db.prepare(`
  INSERT INTO users (name, email, password_hash, role, is_verified) VALUES (?, ?, ?, ?, 0)
`);
const saveOtp = db.prepare(`
  INSERT INTO email_otps (user_id, otp_hash, expires_at, purpose)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(user_id) DO UPDATE SET
    otp_hash = excluded.otp_hash,
    expires_at = excluded.expires_at,
    purpose = excluded.purpose,
    created_at = CURRENT_TIMESTAMP
`);
const findOtp = db.prepare('SELECT otp_hash, expires_at, purpose FROM email_otps WHERE user_id = ?');
const clearOtp = db.prepare('DELETE FROM email_otps WHERE user_id = ?');
const markUserVerified = db.prepare('UPDATE users SET is_verified = 1 WHERE id = ?');
const updateUserPassword = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');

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

function hashOtp(otp) {
  return createHash('sha256').update(otp).digest();
}

function otpMatches(otp, savedOtp) {
  const submittedHash = hashOtp(otp);
  const expectedHash = Buffer.from(savedOtp.otp_hash, 'hex');
  return submittedHash.length === expectedHash.length && timingSafeEqual(submittedHash, expectedHash);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendOtpForUser(user, purpose = 'verification') {
  const otp = String(randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  saveOtp.run(user.id, hashOtp(otp).toString('hex'), expiresAt, purpose);

  try {
    await sendOtpEmail(user.email, otp);
  } catch (error) {
    clearOtp.run(user.id);
    throw error;
  }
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
    await sendOtpForUser(user);
    return res.status(201).json({ message: 'OTP sent to email', email: user.email });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }
    return next(error);
  }
});

router.post('/send-otp', async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  const user = findUserByEmail.get(email);
  if (!user) {
    return res.status(404).json({ message: 'No account exists for that email.' });
  }
  if (user.is_verified) {
    return res.status(400).json({ message: 'This email is already verified.' });
  }

  try {
    await sendOtpForUser(user);
    return res.json({ message: 'OTP sent to email' });
  } catch (error) {
    return next(error);
  }
});

router.post('/verify-otp', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
  if (!email || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ message: 'A valid email and 6-digit OTP are required.' });
  }

  const user = findUserByEmail.get(email);
  const savedOtp = user && findOtp.get(user.id);
  if (!user || !savedOtp) {
    return res.status(400).json({ message: 'Invalid or expired OTP.' });
  }

  if (Date.parse(savedOtp.expires_at) <= Date.now()) {
    clearOtp.run(user.id);
    return res.status(400).json({ message: 'OTP has expired. Request a new code.' });
  }

  if (savedOtp.purpose !== 'verification' || !otpMatches(otp, savedOtp)) {
    return res.status(400).json({ message: 'The OTP is incorrect.' });
  }

  const verifyUser = db.transaction((userId) => {
    markUserVerified.run(userId);
    clearOtp.run(userId);
    return findPublicUserById.get(userId);
  });
  const verifiedUser = verifyUser(user.id);

  return res.json({
    message: 'Email verified successfully.',
    user: verifiedUser,
    token: createToken(verifiedUser),
  });
});

router.post('/forgot-password', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: 'A valid email is required.' });
  }

  const user = findUserByEmail.get(email);
  if (user) {
    try {
      await sendOtpForUser(user, 'password_reset');
    } catch (error) {
      console.error('Unable to send password reset email.', error);
    }
  }

  return res.json({
    message: 'If an account exists for that email, a password reset code has been sent.',
  });
});

router.post('/reset-password', async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
  const { newPassword } = req.body || {};

  if (!isValidEmail(email) || !/^\d{6}$/.test(otp) ||
      typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({
      message: 'A valid email, 6-digit OTP, and password of at least 8 characters are required.',
    });
  }

  const user = findUserByEmail.get(email);
  const savedOtp = user && findOtp.get(user.id);
  if (!user || !savedOtp || savedOtp.purpose !== 'password_reset') {
    return res.status(400).json({ message: 'Invalid or expired reset code.' });
  }

  if (Date.parse(savedOtp.expires_at) <= Date.now()) {
    clearOtp.run(user.id);
    return res.status(400).json({ message: 'Invalid or expired reset code.' });
  }
  if (!otpMatches(otp, savedOtp)) {
    return res.status(400).json({ message: 'Invalid or expired reset code.' });
  }

  try {
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const resetPassword = db.transaction((userId) => {
      const currentOtp = findOtp.get(userId);
      if (!currentOtp || currentOtp.purpose !== 'password_reset') return false;
      if (Date.parse(currentOtp.expires_at) <= Date.now()) {
        clearOtp.run(userId);
        return false;
      }
      if (!otpMatches(otp, currentOtp)) return false;

      updateUserPassword.run(passwordHash, userId);
      clearOtp.run(userId);
      return true;
    });

    if (!resetPassword(user.id)) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }
    return res.json({ message: 'Password reset successfully.' });
  } catch (error) {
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
    if (!user.is_verified) {
      return res.status(403).json({ message: 'Email not verified. Request a verification code.' });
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
