import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from './db.js';

const sampleUsers = [
  { name: 'Demo Customer', email: 'customer@genzdhabba.test', role: 'customer' },
  { name: 'Demo Restaurant', email: 'restaurant@genzdhabba.test', role: 'restaurant' },
  { name: 'Demo Rider', email: 'rider@genzdhabba.test', role: 'rider' },
  { name: 'Demo Admin', email: 'admin@genzdhabba.test', role: 'admin' },
  { name: 'Admin', email: 'admin@genzdhabba.com', role: 'admin' },
];

const insertUser = db.prepare(`
  INSERT INTO users (name, email, password_hash, role)
  VALUES (@name, @email, @password_hash, @role)
  ON CONFLICT(email) DO NOTHING
`);
const getUserId = db.prepare('SELECT id FROM users WHERE email = ?');
const insertBooking = db.prepare(`
  INSERT INTO bookings (user_id, restaurant_name, items_summary, slot_time, total_amount, status)
  SELECT @user_id, @restaurant_name, @items_summary, @slot_time, @total_amount, @status
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE user_id = @user_id AND items_summary = @items_summary AND slot_time = @slot_time
  )
`);
const insertMenuItem = db.prepare(`
  INSERT INTO menu_items (restaurant_id, name, category, price, description, is_available)
  SELECT @restaurant_id, @name, @category, @price, @description, @is_available
  WHERE NOT EXISTS (
    SELECT 1 FROM menu_items WHERE restaurant_id = @restaurant_id AND name = @name
  )
`);

const seed = db.transaction(() => {
  const passwordHash = bcrypt.hashSync('Demo123!', 10);
  for (const user of sampleUsers) {
    insertUser.run({ ...user, password_hash: passwordHash });
  }

  const customerId = getUserId.get('customer@genzdhabba.test').id;
  const restaurantId = getUserId.get('restaurant@genzdhabba.test').id;

  insertBooking.run({
    user_id: customerId,
    restaurant_name: 'Demo Restaurant',
    items_summary: 'Chicken Biryani x1, Mango Lassi x1',
    slot_time: '2026-12-24 19:00',
    total_amount: 850,
    status: 'confirmed',
  });

  insertBooking.run({
    user_id: customerId,
    restaurant_name: 'Demo Restaurant',
    items_summary: 'Zinger Burger x2',
    slot_time: '2026-12-25 13:00',
    total_amount: 1200,
    status: 'pending',
  });

  insertMenuItem.run({
    restaurant_id: restaurantId,
    name: 'Chicken Biryani',
    category: 'Main Course',
    price: 650,
    description: 'Spiced basmati rice with chicken.',
    is_available: 1,
  });

  insertMenuItem.run({
    restaurant_id: restaurantId,
    name: 'Mango Lassi',
    category: 'Drinks',
    price: 200,
    description: 'Chilled yogurt and mango drink.',
    is_available: 1,
  });
});

seed();
db.close();
console.log('Sample users, bookings, and menu items are ready.');
