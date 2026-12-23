import { Router } from 'express';
import db from '../db/db.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();
const editableFields = new Set(['name', 'category', 'price', 'description', 'is_available']);

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseAvailability(value) {
  if (value === true || value === 1 || value === '1' || value === 'true') return 1;
  if (value === false || value === 0 || value === '0' || value === 'false') return 0;
  return null;
}

function findMenuItem(id) {
  return db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id);
}

function canManageMenuItem(user, item) {
  return user.role === 'admin' || item.restaurant_id === user.id;
}

function validateMenuFields(body, requireAllFields) {
  const values = {};
  const fields = Object.keys(body);

  if (fields.some((field) => !editableFields.has(field))) {
    return { error: 'Only name, category, price, description, and is_available can be set.' };
  }
  if (requireAllFields && (!Object.hasOwn(body, 'name') || !Object.hasOwn(body, 'category') || !Object.hasOwn(body, 'price'))) {
    return { error: 'Name, category, and price are required.' };
  }
  if (fields.length === 0) {
    return { error: 'Provide at least one menu item field.' };
  }

  if (Object.hasOwn(body, 'name')) {
    if (typeof body.name !== 'string' || !body.name.trim()) return { error: 'name must be a non-empty string.' };
    values.name = body.name.trim();
  }
  if (Object.hasOwn(body, 'category')) {
    if (typeof body.category !== 'string' || !body.category.trim()) return { error: 'category must be a non-empty string.' };
    values.category = body.category.trim();
  }
  if (Object.hasOwn(body, 'price')) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      return { error: 'price must be a non-negative number.' };
    }
    values.price = body.price;
  }
  if (Object.hasOwn(body, 'description')) {
    if (typeof body.description !== 'string') return { error: 'description must be a string.' };
    values.description = body.description.trim();
  }
  if (Object.hasOwn(body, 'is_available')) {
    const availability = parseAvailability(body.is_available);
    if (availability === null) return { error: 'is_available must be a boolean.' };
    values.is_available = availability;
  }

  return { values };
}

router.get('/', (req, res) => {
  const filters = [];
  const values = [];

  if (req.query.category !== undefined) {
    if (typeof req.query.category !== 'string') {
      return res.status(400).json({ message: 'category must be a string.' });
    }
    filters.push('category = ?');
    values.push(req.query.category);
  }
  if (req.query.restaurant_id !== undefined) {
    const restaurantId = parseId(req.query.restaurant_id);
    if (!restaurantId) {
      return res.status(400).json({ message: 'restaurant_id must be a positive integer.' });
    }
    filters.push('restaurant_id = ?');
    values.push(restaurantId);
  }
  if (req.query.available !== undefined) {
    const available = parseAvailability(req.query.available);
    if (available === null) {
      return res.status(400).json({ message: 'available must be true, false, 1, or 0.' });
    }
    filters.push('is_available = ?');
    values.push(available);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const items = db.prepare(`
    SELECT * FROM menu_items ${whereClause} ORDER BY created_at DESC, id DESC
  `).all(...values);
  return res.json({ items });
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Menu item ID must be a positive integer.' });
  }

  const item = findMenuItem(id);
  if (!item) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }
  return res.json({ item });
});

router.post('/', authenticateToken, requireRole('restaurant', 'admin'), (req, res) => {
  const { values, error } = validateMenuFields(req.body || {}, true);
  if (error) {
    return res.status(400).json({ message: error });
  }

  if (!Object.hasOwn(values, 'description')) values.description = '';
  if (!Object.hasOwn(values, 'is_available')) values.is_available = 1;

  const result = db.prepare(`
    INSERT INTO menu_items (restaurant_id, name, category, price, description, is_available)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    req.user.id,
    values.name,
    values.category,
    values.price,
    values.description,
    values.is_available,
  );

  return res.status(201).json({ item: findMenuItem(result.lastInsertRowid) });
});

function updateMenuItem(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Menu item ID must be a positive integer.' });
  }

  const item = findMenuItem(id);
  if (!item) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }
  if (!canManageMenuItem(req.user, item)) {
    return res.status(403).json({ message: 'You do not have permission to update this menu item.' });
  }

  const { values, error } = validateMenuFields(req.body || {}, false);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const assignments = Object.keys(values).map((field) => `${field} = ?`);
  db.prepare(`UPDATE menu_items SET ${assignments.join(', ')} WHERE id = ?`)
    .run(...Object.values(values), id);
  return res.json({ item: findMenuItem(id) });
}

router.put('/:id', authenticateToken, requireRole('restaurant', 'admin'), updateMenuItem);
router.patch('/:id', authenticateToken, requireRole('restaurant', 'admin'), updateMenuItem);

router.delete('/:id', authenticateToken, requireRole('restaurant', 'admin'), (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: 'Menu item ID must be a positive integer.' });
  }

  const item = findMenuItem(id);
  if (!item) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }
  if (!canManageMenuItem(req.user, item)) {
    return res.status(403).json({ message: 'You do not have permission to delete this menu item.' });
  }

  db.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
  return res.status(204).end();
});

export default router;
