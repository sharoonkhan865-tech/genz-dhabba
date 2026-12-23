import { Router } from 'express';
import db from '../db/db.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticateToken);

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function findBooking(id) {
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
}

function canManageBooking(user, booking) {
  return user.role === 'admin' || booking.user_id === user.id;
}

router.get('/', (req, res) => {
  const bookings = req.user.role === 'admin'
    ? db.prepare('SELECT * FROM bookings ORDER BY created_at DESC, id DESC').all()
    : db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(req.user.id);

  return res.json({ bookings });
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Booking ID must be a positive integer.' });
  }

  const booking = findBooking(id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }
  if (!canManageBooking(req.user, booking)) {
    return res.status(403).json({ message: 'You do not have permission to access this booking.' });
  }

  return res.json({ booking });
});

router.post('/', (req, res) => {
  const { restaurant_name, items_summary, slot_time, total_amount } = req.body || {};
  const restaurantName = typeof restaurant_name === 'string' ? restaurant_name.trim() : '';
  const itemsSummary = typeof items_summary === 'string' ? items_summary.trim() : '';
  const slotTime = typeof slot_time === 'string' ? slot_time.trim() : '';
  const amount = typeof total_amount === 'number' ? total_amount : Number.NaN;

  if (!restaurantName || !itemsSummary || !slotTime || !Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({
      message: 'Restaurant name, items summary, slot time, and a non-negative total amount are required.',
    });
  }

  const result = db.prepare(`
    INSERT INTO bookings (user_id, restaurant_name, items_summary, slot_time, total_amount, status)
    VALUES (?, ?, ?, ?, ?, 'Confirmed')
  `).run(req.user.id, restaurantName, itemsSummary, slotTime, amount);

  return res.status(201).json({ booking: findBooking(result.lastInsertRowid) });
});

router.patch('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Booking ID must be a positive integer.' });
  }

  const booking = findBooking(id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }
  if (!canManageBooking(req.user, booking)) {
    return res.status(403).json({ message: 'You do not have permission to update this booking.' });
  }

  const updates = req.body || {};
  const allowedFields = new Set(['slot_time', 'status']);
  if (Object.keys(updates).some((field) => !allowedFields.has(field))) {
    return res.status(400).json({ message: 'Only slot_time and status can be updated.' });
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Provide slot_time and/or status to update.' });
  }
  if (Object.hasOwn(updates, 'slot_time') && (typeof updates.slot_time !== 'string' || !updates.slot_time.trim())) {
    return res.status(400).json({ message: 'slot_time must be a non-empty string.' });
  }
  if (Object.hasOwn(updates, 'status') && (typeof updates.status !== 'string' || !updates.status.trim())) {
    return res.status(400).json({ message: 'status must be a non-empty string.' });
  }

  const assignments = [];
  const values = [];
  if (Object.hasOwn(updates, 'slot_time')) {
    assignments.push('slot_time = ?');
    values.push(updates.slot_time.trim());
  }
  if (Object.hasOwn(updates, 'status')) {
    assignments.push('status = ?');
    values.push(updates.status.trim());
  }
  values.push(id);

  db.prepare(`UPDATE bookings SET ${assignments.join(', ')} WHERE id = ?`).run(...values);
  return res.json({ booking: findBooking(id) });
});

router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Booking ID must be a positive integer.' });
  }

  const booking = findBooking(id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }
  if (!canManageBooking(req.user, booking)) {
    return res.status(403).json({ message: 'You do not have permission to cancel this booking.' });
  }

  db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
  return res.status(204).end();
});

export default router;
