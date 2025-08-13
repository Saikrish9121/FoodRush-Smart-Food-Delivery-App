const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const pool = mysql.createPool({
  host: 'localhost',
  port:3306,
  user: 'root', // <-- Replace with your MySQL username
  password: 'admin', // <-- Replace with your MySQL password
  database: 'foodrush',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Get all restaurants (with dishes) -- user & admin
app.get('/api/restaurants', requireAuth(), async (req, res) => {
  const [restaurants] = await pool.query('SELECT * FROM restaurants');
  for (const rest of restaurants) {
    const [dishes] = await pool.query('SELECT * FROM dishes WHERE restaurant_id = ?', [rest.id]);
    rest.dishes = dishes;
  }
  res.json(restaurants);
});

// Add a new restaurant -- admin only
app.post('/api/restaurants', requireAuth('admin'), async (req, res) => {
  const { name, logo, address, city, pincode, lat, lng } = req.body;
  const [result] = await pool.query(
    'INSERT INTO restaurants (name, logo, address, city, pincode, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, logo, address, city, pincode, lat, lng]
  );
  const [restaurants] = await pool.query('SELECT * FROM restaurants WHERE id = ?', [result.insertId]);
  res.json(restaurants[0]);
});

// Delete a restaurant -- admin only
app.delete('/api/restaurants/:id', requireAuth('admin'), async (req, res) => {
  await pool.query('DELETE FROM restaurants WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// Add a dish -- admin only
app.post('/api/restaurants/:id/dishes', requireAuth('admin'), async (req, res) => {
  const { name, price, description, picture } = req.body;
  await pool.query(
    'INSERT INTO dishes (restaurant_id, name, price, description, picture) VALUES (?, ?, ?, ?, ?)',
    [req.params.id, name, price, description || '', picture || '']
  );
  const [restaurants] = await pool.query('SELECT * FROM restaurants WHERE id = ?', [req.params.id]);
  const [dishes] = await pool.query('SELECT * FROM dishes WHERE restaurant_id = ?', [req.params.id]);
  const restaurant = restaurants[0];
  restaurant.dishes = dishes;
  res.json(restaurant);
});

// Edit a dish -- admin only
app.put('/api/restaurants/:id/dishes/:dishId', requireAuth('admin'), async (req, res) => {
  const { name, price, description, picture } = req.body;
  await pool.query(
    'UPDATE dishes SET name = ?, price = ?, description = ?, picture = ? WHERE id = ? AND restaurant_id = ?',
    [name, price, description || '', picture || '', req.params.dishId, req.params.id]
  );
  const [restaurants] = await pool.query('SELECT * FROM restaurants WHERE id = ?', [req.params.id]);
  const [dishes] = await pool.query('SELECT * FROM dishes WHERE restaurant_id = ?', [req.params.id]);
  const restaurant = restaurants[0];
  restaurant.dishes = dishes;
  res.json(restaurant);
});

// Delete a dish -- admin only
app.delete('/api/restaurants/:id/dishes/:dishId', requireAuth('admin'), async (req, res) => {
  await pool.query('DELETE FROM dishes WHERE id = ? AND restaurant_id = ?', [req.params.dishId, req.params.id]);
  const [restaurants] = await pool.query('SELECT * FROM restaurants WHERE id = ?', [req.params.id]);
  const [dishes] = await pool.query('SELECT * FROM dishes WHERE restaurant_id = ?', [req.params.id]);
  const restaurant = restaurants[0];
  restaurant.dishes = dishes;
  res.json(restaurant);
});

// --- USER ENDPOINTS ---
// Place an order (user only)
app.post('/api/orders', requireAuth('user'), async (req, res) => {
  const { restaurant_id, items } = req.body; // items: [{dish_id, quantity, price}]
  if (!items || !items.length) return res.status(400).json({ error: 'No items in order' });
  const [orderResult] = await pool.query(
    'INSERT INTO orders (user_id, restaurant_id, status) VALUES (?, ?, ?)',
    [req.user.id, restaurant_id, 'pending']
  );
  const orderId = orderResult.insertId;
  for (const item of items) {
    await pool.query(
      'INSERT INTO order_items (order_id, dish_id, quantity, price) VALUES (?, ?, ?, ?)',
      [orderId, item.dish_id, item.quantity, item.price]
    );
  }
  res.json({ success: true, order_id: orderId });
});

// Get user's orders (user only)
app.get('/api/orders', requireAuth('user'), async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  for (const order of orders) {
    const [items] = await pool.query('SELECT oi.*, d.name, d.picture FROM order_items oi JOIN dishes d ON oi.dish_id = d.id WHERE oi.order_id = ?', [order.id]);
    order.items = items;
  }
  res.json(orders);
});

// Mark order as delivered (user only, only if user owns the order)
app.put('/api/orders/:orderId/delivered', requireAuth('user'), async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.orderId, req.user.id]);
  if (!orders.length) return res.status(404).json({ error: 'Order not found' });
  await pool.query('UPDATE orders SET status = ? WHERE id = ?', ['delivered', req.params.orderId]);
  res.json({ success: true });
});

// Add a review (user only, only after delivery)
app.post('/api/reviews', requireAuth('user'), async (req, res) => {
  const { dish_id, order_id, rating, comment } = req.body;
  if (!dish_id || !order_id || !rating) return res.status(400).json({ error: 'Missing fields' });
  // Check if order is delivered and belongs to user
  const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ? AND status = ?', [order_id, req.user.id, 'delivered']);
  if (!orders.length) return res.status(400).json({ error: 'Order not delivered or not found' });
  await pool.query(
    'INSERT INTO reviews (user_id, dish_id, order_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, dish_id, order_id, rating, comment || '']
  );
  res.json({ success: true });
});

// Get reviews for a dish (public)
app.get('/api/dishes/:dishId/reviews', async (req, res) => {
  const [reviews] = await pool.query(
    'SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.dish_id = ? ORDER BY r.created_at DESC',
    [req.params.dishId]
  );
  res.json(reviews);
});

// Get user profile and order history (user only)
app.get('/api/profile', requireAuth('user'), async (req, res) => {
  const [users] = await pool.query('SELECT id, email, name, created_at FROM users WHERE id = ?', [req.user.id]);
  if (!users.length) return res.status(404).json({ error: 'User not found' });
  const user = users[0];
  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  user.orders = orders;
  res.json(user);
});

const bcrypt = require('bcrypt');
const crypto = require('crypto');

// --- AUTH MIDDLEWARE (JWT) ---
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'foodrush_secret';

function requireAuth(role) {
  return (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'Not authenticated' });
    try {
      const token = auth.split(' ')[1];
      const payload = jwt.verify(token, JWT_SECRET);
      if (role && payload.role !== role) return res.status(403).json({ error: 'Forbidden' });
      req.user = payload;
      next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

// --- USER REGISTRATION ---
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    const [result] = await pool.query(
      'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
      [email, hash, name]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

// --- ADMIN REGISTRATION ---
app.post('/api/admin/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const hash = await bcrypt.hash(password, 10);
  try {
    const [result] = await pool.query(
      'INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)',
      [email, hash, name]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

// --- USER LOGIN ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (!users.length) return res.status(401).json({ error: 'User not found' });
  const user = users[0];
  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return res.status(401).json({ error: 'Invalid password' });
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: 'user' }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name, role: 'user' } });
});

// --- ADMIN LOGIN ---
app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const [admins] = await pool.query('SELECT * FROM admins WHERE email = ?', [email]);
  if (!admins.length) return res.status(401).json({ error: 'Admin not found' });
  const admin = admins[0];
  const match = await bcrypt.compare(password, admin.password_hash);
  if (!match) return res.status(401).json({ error: 'Invalid password' });
  const token = jwt.sign({ id: admin.id, email: admin.email, name: admin.name, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ success: true, token, admin: { id: admin.id, email: admin.email, name: admin.name, role: 'admin' } });
});

// --- FORGOT PASSWORD (simulate email) ---
app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (!users.length) return res.status(404).json({ error: 'User not found' });
  const token = crypto.randomBytes(16).toString('hex');
  // In real app, send token via email
  console.log(`Password reset token for ${email}: ${token}`);
  res.json({ success: true, token });
});

// --- PROTECTED ROUTE EXAMPLE ---
app.get('/api/protected', requireAuth(), (req, res) => {
  res.json({ message: `Hello, ${req.user.email}!` });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
