
// --- 1) Imports ---
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const crypto = require('crypto');

// --- 2) Middleware imports ---
const auth = require('./middleware/auth'); 
const adminAuth = require('./middleware/adminAuth');

// --- 3) Configuration (env-first with safe fallbacks) ---
const PAYUMONEY_KEY = process.env.PAYUMONEY_KEY || 'gtKFFx';
const PAYUMONEY_SALT = process.env.PAYUMONEY_SALT || '4R38IvwiV57FwVpsgOvTXBdLE4tHUXFW';
const PAYU_URL = process.env.PAYU_URL || 'https://test.payu.in/_payment';

// For PayU redirects and serving frontend success/failure pages
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://127.0.0.1:5500/frontend'

// JWT secret MUST match your middleware implementation
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-that-no-one-knows';

// Booking status values used throughout
const BOOKING_STATUS = Object.freeze({
  PENDING: 'pending',
  AWAITING_PAYMENT: 'awaiting_payment',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled'
});

// Allowed service categories (strict validation)
const ALLOWED_CATEGORIES = new Set([
  'event-lifestyle',
  'home-assistance',
  'moving-delivery',
  'education-training',
  'home-maintenance'
]);

// Temporary store to correlate PayU txn → bookingId while callback completes
const pendingBookings = new Map();

// --- 4) App & Middleware ---
const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());
// Needed for PayU form POSTs
app.use(express.urlencoded({ extended: true }));

// Optionally serve a /frontend folder directly (success/failure pages)
app.use(express.static(path.join(__dirname, 'frontend')));

// --- 5) Database Connection (use pool + promises) ---
const db = mysql
  .createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'localservice_user',
    password: process.env.DB_PASSWORD || 'your_strong_secure_password',
    database: process.env.DB_NAME || 'local_service_db'
  })
  .promise();

// ================================================================
// HEALTH / TEST
// ================================================================
app.get('/test-db', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS solution');
    res.json({ message: 'MySQL connection successful!', solution: rows[0].solution });
  } catch (err) {
    console.error('Database connection error:', err);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// ================================================================
// AUTH (Register / Login)
// ================================================================
app.post('/api/register', async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;

    if (!full_name || !email || !password || !role)
      return res.status(400).json({ error: 'All fields (full_name, email, password, role) are required.' });

    if (!['customer', 'provider'].includes(role))
      return res.status(400).json({ error: 'Invalid role. Must be "customer" or "provider".' });

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ error: 'Email is already in use.' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    await db.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [full_name, email, password_hash, role]
    );

    if (role === 'provider') {
      // Create minimal provider profile row; extend columns as needed
      const [u] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
      await db.query(
        'INSERT INTO provider_profiles (user_id, bio, location, phone_number) VALUES (?, ?, ?, ?)',
        [u[0].id, '', '', '']
      );
    }

    res.status(201).json({ message: 'User registered successfully!' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ================================================================
// SERVICES (Public + Provider CRUD)
// ================================================================
app.get('/api/services', async (req, res) => {
  try {
    const { category, servicetype } = req.query;

    let sql = `
      SELECT 
        s.id, s.provider_id, s.service_name, s.description, s.price, s.category, s.service_type, s.phone_number,
        u.full_name AS provider_name
      FROM services s
      JOIN users u ON s.provider_id = u.id
      WHERE u.role = 'provider'`;

    const params = [];
    if (category) {
      sql += ' AND s.category = ?';
      params.push(category);
    }
    if (servicetype) {
      sql += ' AND s.service_type = ?';
      params.push(servicetype);
    }

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Get services error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/services', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Access denied. Providers only.' });

    const { service_name, description = '', price, category, service_type, phone_number } = req.body;
    if (!service_name || price == null || !category || !service_type || !phone_number)
      return res.status(400).json({ error: 'service_name, price, category, service_type, phone_number are required.' });

    if (!ALLOWED_CATEGORIES.has(category))
      return res.status(400).json({ error: 'Invalid category.' });

    await db.query(
      'INSERT INTO services (provider_id, service_name, description, price, category, service_type, phone_number) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.userId, service_name, description, price, category, service_type, phone_number]
    );

    res.status(201).json({ message: 'Service created successfully!' });
  } catch (err) {
    console.error('Service creation error:', err);
    res.status(500).json({ error: 'Server error while creating service' });
  }
});

app.get('/api/services/my-services', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Access denied. Not a provider.' });
    const [rows] = await db.query('SELECT * FROM services WHERE provider_id = ?', [req.user.userId]);
    res.json(rows);
  } catch (err) {
    console.error('Get my-services error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/services/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Access denied. Providers only.' });
    const { id } = req.params;
    const { service_name, description = '', price, category, service_type, phone_number } = req.body;

    if (!service_name || price == null || !category || !service_type || !phone_number)
      return res.status(400).json({ error: 'service_name, price, category, service_type, phone_number are required.' });

    if (!ALLOWED_CATEGORIES.has(category))
      return res.status(400).json({ error: 'Invalid category.' });

    const [result] = await db.query(
      `UPDATE services SET service_name=?, description=?, price=?, category=?, service_type=?, phone_number=?
       WHERE id=? AND provider_id=?`,
      [service_name, description, price, category, service_type, phone_number, id, req.user.userId]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Service not found or not owned by you.' });

    res.json({ message: 'Service updated successfully!' });
  } catch (err) {
    console.error('Update service error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/services/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Access denied. Providers only.' });
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM services WHERE id = ? AND provider_id = ?', [id, req.user.userId]);
    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Service not found or not owned by you.' });
    res.json({ message: 'Service deleted successfully' });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ================================================================
// BOOKINGS
// ================================================================
// Customer creates booking → status PENDING
app.post('/api/bookings', auth, async (req, res) => {
  try {
    if (req.user.role !== 'customer') return res.status(403).json({ error: 'Only customers can request bookings.' });

    const { service_id, booking_time, customer_phone = '', booking_details = '' } = req.body;
    if (!service_id || !booking_time)
      return res.status(400).json({ error: 'service_id and booking_time are required.' });

    await db.query(
      `INSERT INTO bookings (customer_id, service_id, booking_time, status, customer_phone, booking_details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.userId, service_id, booking_time, BOOKING_STATUS.PENDING, customer_phone, booking_details]
    );

    res.status(201).json({ message: 'Booking request sent successfully!' });
  } catch (err) {
    console.error('Booking create error:', err);
    res.status(500).json({ error: 'Server error while creating booking request' });
  }
});

// Customer views their bookings
app.get('/api/bookings/my-bookings', auth, async (req, res) => {
  try {
    if (req.user.role !== 'customer') return res.status(403).json({ error: 'Access denied. Not a customer.' });

    const [rows] = await db.query(
      `SELECT 
         b.id, b.booking_time, b.status, b.agreed_price,
         s.service_name, s.price AS base_price,
         u.full_name AS provider_name
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users u ON s.provider_id = u.id
       WHERE b.customer_id = ?
       ORDER BY b.booking_time DESC`,
      [req.user.userId]
    );

    res.json(rows);
  } catch (err) {
    console.error('Get my-bookings error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Provider views incoming bookings
app.get('/api/bookings/provider', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Access denied. Providers only.' });

    const [rows] = await db.query(
      `SELECT 
         b.id, b.booking_time, b.status, b.customer_phone, b.booking_details, b.agreed_price,
         s.service_name, s.price AS base_price,
         u.full_name AS customer_name, u.email AS customer_email
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users u ON b.customer_id = u.id
       WHERE s.provider_id = ?
       ORDER BY b.booking_time ASC`,
      [req.user.userId]
    );

    res.json(rows);
  } catch (err) {
    console.error('Get provider bookings error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Provider updates booking status
// - When provider sends status=confirmed, it moves to AWAITING_PAYMENT
// - accepted body: { status: 'confirmed'|'cancelled', agreed_price?: number }
app.put('/api/bookings/status/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Providers only.' });

    const bookingId = req.params.id;
    const { status, agreed_price } = req.body;

    let newStatus;
    if (status === 'confirmed') newStatus = BOOKING_STATUS.AWAITING_PAYMENT;
    else if (status === 'cancelled') newStatus = BOOKING_STATUS.CANCELLED;
    else return res.status(400).json({ error: 'Invalid status. Use "confirmed" or "cancelled".' });

    // Ensure provider owns the service of this booking
    const [result] = await db.query(
      `UPDATE bookings b
       JOIN services s ON b.service_id = s.id
       SET b.status = ?, b.agreed_price = ?
       WHERE b.id = ? AND s.provider_id = ?`,
      [newStatus, agreed_price ?? null, bookingId, req.user.userId]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Booking not found or not authorized.' });

    res.json({ message: `Booking ${newStatus} successfully!` });
  } catch (err) {
    console.error('Update booking status error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});
app.get('/api/bookings/:id', auth, async (req, res) => {
    try {
        const bookingId = req.params.id;

        const [rows] = await db.query(
            `SELECT b.*, 
                    s.service_name, s.price AS base_price,
                    p.full_name AS provider_name,
                    c.full_name AS customer_name, c.email AS customer_email
             FROM bookings b
             JOIN services s ON b.service_id = s.id
             JOIN users p ON s.provider_id = p.id
             JOIN users c ON b.customer_id = c.id
             WHERE b.id = ?`,
            [bookingId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "Booking not found" });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});


// ================================================================
// PAYMENTS (PayU Test)
// ================================================================
// Customer clicks "Pay Now" → server returns auto-submitting HTML form to PayU
app.post('/api/payment/create-order/:bookingId', auth, async (req, res) => {
  console.log('--- PAYMENT INIT STARTED ---');
  try {
    if (req.user.role !== 'customer') return res.status(403).send('Only customers can pay.');

    const bookingId = req.params.bookingId;
    // Look up booking, ensure awaiting_payment and belongs to this customer
    const [rows] = await db.query(
      `SELECT b.id, b.agreed_price, s.price AS base_price, s.service_name
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       WHERE b.id = ? AND b.customer_id = ? AND b.status = ?`,
      [bookingId, req.user.userId, BOOKING_STATUS.AWAITING_PAYMENT]
    );

    if (rows.length === 0) return res.status(404).json({ error: 'Booking not found or not ready for payment.' });

    const { id, agreed_price, base_price, service_name } = rows[0];

    // Prefer agreed_price (dynamic); fallback to base_price; final fallback to 1.00 to avoid crashes
    const amountNum = Number(agreed_price ?? base_price ?? 1);
    const amount = amountNum.toFixed(2);

    const txnid = `booking_${id}_${Date.now()}`;
    const productinfo = service_name;
    const firstname = req.user.full_name || 'Customer';
    const email = req.user.email || 'customer@example.com';
    const phone = '9999999999'; // Optional: derive from booking/customer profile

    const surl = `${req.protocol}://${req.get('host')}/api/payment/success`;
    const furl = `${req.protocol}://${req.get('host')}/api/payment/failure`;

    // Store reference until callback verifies
    pendingBookings.set(txnid, { bookingId: id, amount });

    // Build PayU hash string (per docs)
    const hashString = `${PAYUMONEY_KEY}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${PAYUMONEY_SALT}`;
    const hash = crypto.createHash('sha512').update(hashString).digest('hex');

    // Respond with auto-submitting form to PayU
    res.send(`
      <html>
        <body onload="document.forms[0].submit()">
          <form action="${PAYU_URL}" method="POST" name="payuForm">
            <input type="hidden" name="key" value="${PAYUMONEY_KEY}" />
            <input type="hidden" name="txnid" value="${txnid}" />
            <input type="hidden" name="amount" value="${amount}" />
            <input type="hidden" name="productinfo" value="${productinfo}" />
            <input type="hidden" name="firstname" value="${firstname}" />
            <input type="hidden" name="email" value="${email}" />
            <input type="hidden" name="phone" value="${phone}" />
            <input type="hidden" name="surl" value="${surl}" />
            <input type="hidden" name="furl" value="${furl}" />
            <input type="hidden" name="hash" value="${hash}" />
          </form>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('--- PAYMENT INIT FAILED ---', err);
    res.status(500).send('Payment setup failed');
  }
});

// PayU success POST callback → verify hash → mark booking CONFIRMED → redirect to frontend
// PayU success POST callback
app.post('/api/payment/success', async (req, res) => {
  try {
    const { status, txnid, amount, productinfo, firstname, email, hash: receivedHash } = req.body;

    const verifyString = `${PAYUMONEY_SALT}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${PAYUMONEY_KEY}`;
    const calculatedHash = crypto.createHash('sha512').update(verifyString).digest('hex');

    if (status !== 'success' || receivedHash !== calculatedHash) {
      if (txnid) pendingBookings.delete(txnid);
      return res.redirect(`${FRONTEND_URL}/payment-failure.html`);
    }

    const entry = pendingBookings.get(txnid);
    if (!entry) {
      return res.redirect(`${FRONTEND_URL}/payment-failure.html`);
    }

    const bookingId = entry.bookingId;

    // ---------------------------------
    // ❗ Update booking as CONFIRMED
    // ---------------------------------
    await db.query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [BOOKING_STATUS.CONFIRMED, bookingId]
    );

    pendingBookings.delete(txnid);

    // ---------------------------------
    // 🧾 Generate PDF Receipt
    // ---------------------------------
    const PDFDocument = require("pdfkit");
    const fs = require("fs");
    const receiptPath = path.join(__dirname, 'receipts', `receipt-${bookingId}.pdf`);

    const doc = new PDFDocument();
    doc.pipe(fs.createWriteStream(receiptPath));

    doc.fontSize(26).text("Payment Receipt", { align: "center" });
    doc.moveDown();

    doc.fontSize(14).text(`Booking ID: ${bookingId}`);
    doc.text(`Transaction ID: ${txnid}`);
    doc.text(`Amount Paid: Rs${amount}`);
    doc.text(`Service: ${productinfo}`);
    doc.text(`Customer Name: ${firstname}`);
    doc.text(`Customer Email: ${email}`);
    doc.text(`Date: ${new Date().toLocaleString()}`);

    doc.moveDown();
    doc.text("Thank you for using our service!", { align: "center" });

    doc.end();

    // ---------------------------------
    // Redirect user to success page with booking ID
    // ---------------------------------
    res.redirect(`${FRONTEND_URL}/payment-success.html?bookingId=${bookingId}`);

  } catch (err) {
    console.error('Payment success handler error:', err);
    res.redirect(`${FRONTEND_URL}/payment-failure.html`);
  }
});

const PDFDocument = require('pdfkit');

app.get('/api/payment/receipt/:bookingId', auth, async (req, res) => {
  try {
    const bookingId = req.params.bookingId;

    // Fetch booking details
    const [rows] = await db.query(
      `SELECT 
         b.id, b.booking_time, b.agreed_price, b.booking_details,
         s.service_name, s.price AS base_price,
         c.full_name AS customer_name, c.email AS customer_email,
         p.full_name AS provider_name
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users c ON b.customer_id = c.id
       JOIN users p ON s.provider_id = p.id
       WHERE b.id = ? AND b.status = 'confirmed'`,
      [bookingId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Booking not found or not confirmed." });
    }

    const booking = rows[0];
    const amount = booking.agreed_price ?? booking.base_price;

    // Prepare the PDF stream
    const doc = new PDFDocument();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=receipt-${bookingId}.pdf`);

    doc.pipe(res);

    // --- PDF CONTENT ---
    doc.fontSize(22).text("Service Booking Payment Receipt", { align: "center" });
    doc.moveDown();

    doc.fontSize(14).text(`Booking ID: ${booking.id}`);
    doc.text(`Customer: ${booking.customer_name}`);
    doc.text(`Email: ${booking.customer_email}`);
    doc.text(`Provider: ${booking.provider_name}`);
    doc.text(`Service: ${booking.service_name}`);
    doc.text(`Booking Time: ${new Date(booking.booking_time).toLocaleString()}`);
    doc.text(`Amount Paid: Rs ${amount}`);
    doc.text(`Details: ${booking.booking_details || 'N/A'}`);

    doc.end();

  } catch (err) {
    console.error("Receipt generation error:", err);
    res.status(500).json({ error: "Server error while generating receipt" });
  }
});



// PayU failure POST callback → clean pending map → redirect
app.post('/api/payment/failure', (req, res) => {
  try {
    const { txnid } = req.body || {};
    if (txnid) pendingBookings.delete(txnid);
  } catch (e) {
    console.error('Payment failure handler error:', e);
  }
  res.redirect(`${FRONTEND_URL}/payment-failure.html`);
});

// ================================================================
// ADMIN
// ================================================================
app.get('/api/admin/all-users', adminAuth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, full_name, email, role, created_at FROM users');
    res.json(rows);
  } catch (err) {
    console.error('Admin all-users error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/admin/all-bookings', adminAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
         b.id, b.status, b.booking_time, b.agreed_price,
         c.full_name AS customer_name,
         p.full_name AS provider_name,
         s.service_name
       FROM bookings b
       JOIN users c ON b.customer_id = c.id
       JOIN services s ON b.service_id = s.id
       JOIN users p ON s.provider_id = p.id
       ORDER BY b.booking_time DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Admin all-bookings error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ================================================================
// START SERVER
// ================================================================
app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});
