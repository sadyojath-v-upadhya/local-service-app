// 1. Import all necessary packages
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Import Middleware
const auth = require('./middleware/auth'); // Standardized to 'auth'
const adminAuth = require('./middleware/adminAuth');
const crypto = require('crypto');

// Use the universal test keys
const PAYUMONEY_KEY = 'gtKFFx';
const PAYUMONEY_SALT = '4R38IvwiV57FwVpsgOvTXBdLE4tHUXFW';
const PAYU_URL = "https://test.payu.in/_payment"; 

// This must match your "Go Live" server address
// const FRONTEND_URL = 'http://127.0.0.1:5500'; 
const FRONTEND_URL = 'http://127.0.0.1:5500/frontend';
// We still need this, but it will store bookingId now
const pendingBookings = new Map();

// 2. Set up the Express app
const app = express();
const port = 3000; 

// 3. Set up middleware
app.use(cors()); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); // For PayU form responses

// 4. Set up MySQL database connection
// !! IMPORTANT: Replace with your own password and database name !!
const db = mysql.createPool({
    host: 'localhost',
    user: 'localservice_user',
    password: 'your_strong_secure_password', // <-- MAKE SURE YOU HAVE FIXED THIS
    database: 'local_service_db'
}).promise(); 

// 5. Define JWT Secret Key
const JWT_SECRET = 'your-super-secret-key-that-no-one-knows'; // <-- MAKE SURE YOU HAVE FIXED THIS

// --- Test Route ---
app.get('/test-db', async (req, res) => {
    try {
        const [results] = await db.query('SELECT 1 + 1 AS solution');
        res.json({
            message: 'MySQL connection successful!',
            solution: `1 + 1 = ${results[0].solution}`
        });
    } catch (err) {
        console.error('Database connection error:', err);
        res.status(500).json({ error: 'Database connection failed' });
    }
});


// --- PUBLIC API Endpoints ---

// 1. User Registration
app.post('/api/register', async (req, res) => {
    try {
        const { full_name, email, password, role } = req.body;

        if (!full_name || !email || !password || !role) {
            return res.status(400).json({ error: 'All fields are required.' });
        }
        if (!['customer', 'provider'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role. Must be "customer" or "provider".' });
        }

        const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(409).json({ error: 'Email is already in use.' });
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        await db.query(
            'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [full_name, email, password_hash, role]
        );
        
        if (role === 'provider') {
            const [newUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
            const newUserId = newUser[0].id;
            await db.query(
                'INSERT INTO provider_profiles (user_id, bio, location, phone_number) VALUES (?, ?, ?, ?)',
                [newUserId, '', '', '']
            );
        }
        res.status(201).json({ message: 'User registered successfully!' });

    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// 2. User Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const user = users[0];

        const isPasswordMatch = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const payload = { 
            userId: user.id, 
            email: user.email, 
            role: user.role, 
            full_name: user.full_name 
        };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

        res.status(200).json({
            message: 'Login successful!',
            token: token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error during login' });
    }
});

// 5. Get All Services (Public, with Filtering)
app.get('/api/services', async (req, res) => {
    try {
        const { category, servicetype } = req.query; 

        let sql = `
            SELECT 
                services.id, 
                services.service_name, 
                services.description, 
                services.price, 
                services.category, 
                services.service_type,
                services.phone_number, 
                users.full_name AS provider_name 
            FROM services 
            JOIN users ON services.provider_id = users.id 
            WHERE users.role = 'provider'
        `;
        
        const params = []; 

        if (category) {
            sql += ' AND services.category = ?';
            params.push(category);
        }
        
        if (servicetype) {
            sql += ' AND services.service_type = ?';
            params.push(servicetype);
        }
        
        const [services] = await db.query(sql, params);
        res.status(200).json(services);

    } catch (err) {
        console.error('Get all services error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});


// --- PROTECTED API Endpoints (Require a valid token) ---

// 3. Create a new Service (Providers Only)
app.post('/api/services', auth, async (req, res) => { 
    if (req.user.role !== 'provider') {
        return res.status(403).json({ error: 'Access denied. Only providers can create services.' });
    }
    try {
        const { service_name, description, price, category, service_type, phone_number } = req.body;
        const provider_id = req.user.userId;

        if (!service_name || !price || !category || !service_type || !phone_number) {
            return res.status(400).json({ error: 'Service name, price, category, service type, and phone number are required.' });
        }
        
        if (!['event-lifestyle', 'home-assistance', 'moving-delivery', 'education-training', 'home-maintenance'].includes(category)) {
            return res.status(400).json({ error: 'Invalid category.' });
        }

        await db.query(
            'INSERT INTO services (provider_id, service_name, description, price, category, service_type, phone_number) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [provider_id, service_name, (description || ''), price, category, service_type, phone_number]
        );
        res.status(201).json({ message: 'Service created successfully!' });
    } catch (err) {
        console.error('Service creation error:', err);
        res.status(500).json({ error: 'Server error while creating service' });
    }
});

// 4. Get a Provider's OWN Services (Providers Only)
app.get('/api/services/my-services', auth, async (req, res) => {
    if (req.user.role !== 'provider') {
        return res.status(403).json({ error: 'Access denied. Not a provider.' });
    }
    try {
        const provider_id = req.user.userId;
        const [services] = await db.query(
            'SELECT * FROM services WHERE provider_id = ?',
            [provider_id]
        );
        res.status(200).json(services);
    } catch (err) {
        console.error('Get my-services error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// 6. Create a new Booking Request (Customers Only)
// === THIS ROUTE IS NOW MUCH SIMPLER ===
app.post('/api/bookings', auth, async (req, res) => {
    if (req.user.role !== 'customer') {
        return res.status(403).json({ error: 'Only customers can request bookings.' });
    }
    try {
        const { 
            service_id, 
            booking_time, 
            customer_phone, 
            booking_details
        } = req.body;
        
        const customer_id = req.user.userId;

        if (!service_id || !booking_time) {
            return res.status(400).json({ error: 'Service ID and time are required.' });
        }

        // Save to DB with 'pending' status
        await db.query(
            'INSERT INTO bookings (customer_id, service_id, booking_time, status, customer_phone, booking_details) VALUES (?, ?, ?, ?, ?, ?)',
            [
                customer_id, 
                service_id, 
                booking_time, 
                'pending', // Default status is 'pending'
                customer_phone, 
                booking_details
            ]
        );

        res.status(201).json({ message: 'Booking request sent successfully!' });

    } catch (err) {
        console.error('Booking request error:', err);
        res.status(500).json({ error: 'Server error while creating booking request' });
    }
});

// 7. Get a Customer's OWN Bookings (Customers Only)
app.get('/api/bookings/my-bookings', auth, async (req, res) => {
    if (req.user.role !== 'customer') {
        return res.status(403).json({ error: 'Access denied. Not a customer.' });
    }
    try {
        const customer_id = req.user.userId;
        // We MUST join with services to get the price and name for the "Pay Now" button
        const [bookings] = await db.query(
            `SELECT 
                bookings.id,
                bookings.booking_time,
                bookings.status,
                services.service_name,
                services.price,
                users.full_name AS provider_name
            FROM bookings
            JOIN services ON bookings.service_id = services.id
            JOIN users ON services.provider_id = users.id
            WHERE bookings.customer_id = ?
            ORDER BY bookings.booking_time DESC`,
            [customer_id]
        );
        res.status(200).json(bookings);
    } catch (err) {
        console.error('Get my-bookings error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});


// --- ADMIN-ONLY Endpoints (Require admin role) ---
app.get('/api/admin/all-users', adminAuth, async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, full_name, email, role, created_at FROM users'
        );
        res.status(200).json(users);
    } catch (err) {
        console.error('Admin get users error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/all-bookings', adminAuth, async (req, res) => {
    try {
        const [bookings] = await db.query(
            `SELECT 
                bookings.id, 
                bookings.status, 
                bookings.booking_time,
                c_user.full_name AS customer_name,
                p_user.full_name AS provider_name,
                services.service_name
            FROM bookings
            JOIN users AS c_user ON bookings.customer_id = c_user.id
            JOIN services ON bookings.service_id = services.id
            JOIN users AS p_user ON services.provider_id = p_user.id
            ORDER BY bookings.booking_time DESC`
        );
        res.status(200).json(bookings);
    } catch (err) {
        console.error('Admin get bookings error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE a service (for providers) - ASYNC/AWAIT VERSION
app.delete('/api/services/:id', auth, async (req, res) => { 
    try { 
        const serviceId = req.params.id;
        const providerId = req.user.userId; 

        const sql = 'DELETE FROM services WHERE id = ? AND provider_id = ?';
        
        const [result] = await db.query(sql, [serviceId, providerId]); 

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Service not found or you are not authorized to delete it.' });
        }
        res.json({ message: 'Service deleted successfully' });

    } catch (err) { 
        console.error('Error deleting service:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});

// UPDATE a service (Providers Only)
app.put('/api/services/:id', auth, async (req, res) => {
    try {
        const serviceId = req.params.id;
        const providerId = req.user.userId;
        const { service_name, description, price, category, service_type, phone_number } = req.body;

        if (!service_name || !price || !category || !service_type || !phone_number) {
            return res.status(400).json({ error: 'Service name, price, category, service type, and phone number are required.' });
        }

        const sql = `
            UPDATE services 
            SET 
                service_name = ?, 
                description = ?, 
                price = ?, 
                category = ?,
                service_type = ?,
                phone_number = ?
            WHERE 
                id = ? AND provider_id = ?
        `;
        
        const [result] = await db.query(sql, [
            service_name,
            description,
            price,
            category,
            service_type,
            phone_number,
            serviceId,
            providerId
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Service not found or you are not authorized to update it.' });
        }

        res.json({ message: 'Service updated successfully!' });

    } catch (err) {
        console.error('Error updating service:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});

// GET a Provider's OWN Bookings (Providers Only)
app.get('/api/bookings/provider', auth, async (req, res) => {
    try {
        const providerId = req.user.userId; 

        const sql = `
            SELECT 
                bookings.id,
                bookings.booking_time,
                bookings.status,
                bookings.customer_phone,
                bookings.booking_details,
                services.service_name,
                users.full_name AS customer_name,
                users.email AS customer_email
            FROM bookings
            JOIN services ON bookings.service_id = services.id
            JOIN users ON bookings.customer_id = users.id
            WHERE services.provider_id = ?
            ORDER BY bookings.booking_time ASC
        `;
        
        const [bookings] = await db.query(sql, [providerId]);

        res.json(bookings);

    } catch (err) {
        console.error('Get provider bookings error:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});

// UPDATE a Booking Status (Providers Only)
// === THIS ROUTE'S LOGIC IS UPDATED ===
app.put('/api/bookings/status/:id', auth, async (req, res) => {
    try {
        const providerId = req.user.userId;
        const bookingId = req.params.id;
        const { status } = req.body; // status will be 'confirmed' or 'cancelled'

        let newStatus = '';
        if (status === 'confirmed') {
            // Provider confirms, so now customer must pay
            newStatus = 'awaiting_payment';
        } else if (status === 'cancelled') {
            newStatus = 'cancelled';
        } else {
            return res.status(400).json({ error: 'Invalid status.' });
        }

        const sql = `
            UPDATE bookings b
            JOIN services s ON b.service_id = s.id
            SET b.status = ?
            WHERE b.id = ? AND s.provider_id = ?
        `;

        const [result] = await db.query(sql, [newStatus, bookingId, providerId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Booking not found or you are not authorized to update it.' });
        }

        res.json({ message: `Booking ${newStatus} successfully!` });

    } catch (err) {
        console.error('Update booking status error:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});


// === PAYMENT ROUTES ===

// === NEW ROUTE: Customer clicks "Pay Now" ===
app.post('/api/payment/create-order/:bookingId', auth, async (req, res) => {
    console.log("--- CREATE ORDER ATTEMPT RECEIVED ---"); 
    try {
        const bookingId = req.params.bookingId;
        const customer_id = req.user.userId;

        // 1. Get the booking details from the DB
        const [bookingRows] = await db.query(
            `SELECT b.id, s.price, s.service_name 
             FROM bookings b 
             JOIN services s ON b.service_id = s.id
             WHERE b.id = ? AND b.customer_id = ? AND b.status = 'awaiting_payment'`,
            [bookingId, customer_id]
        );

        if (bookingRows.length === 0) {
            return res.status(404).json({ error: 'Booking not found or not awaiting payment.' });
        }

        const booking = bookingRows[0];
        
        // 2. Prepare data for PayU
        const txnid = `booking_${booking.id}_${Date.now()}`;
        const amount = parseFloat(booking.price).toFixed(2); 
        const productinfo = booking.service_name;
        const firstname = req.user.full_name;
        const email = req.user.email;
        const phone = '9999999999'; // You can get this from the booking if you stored it
        const surl = 'http://localhost:3000/api/payment/success';
        const furl = 'http://localhost:3000/api/payment/failure';

        // 3. Store txnid -> bookingId mapping
        pendingBookings.set(txnid, { 
            bookingId: booking.id
        });

        // 4. Create the HASH
        const hashString = `${PAYUMONEY_KEY}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${PAYUMONEY_SALT}`;
        const hash = crypto.createHash('sha512').update(hashString).digest('hex');

        // 5. Send the form
        let htmlForm = `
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
        `;

        res.send(htmlForm);

    } catch (err) {
        console.error('--- CREATE ORDER FAILED ---:', err);
        res.status(500).json({ error: 'Server error while creating payment order' });
    }
});


// === Payment Failure ===
app.post('/api/payment/failure', (req, res) => {
    const txnid = req.body.txnid;
    if (txnid) {
        pendingBookings.delete(txnid); 
    }
    res.redirect(`${FRONTEND_URL}/payment-failure.html`); 
});

// === Payment Success (LOGIC IS UPDATED) ===
app.post('/api/payment/success', async (req, res) => {
    try {
        const status = req.body.status;
        const txnid = req.body.txnid;
        const amount = parseFloat(req.body.amount).toFixed(2); 
        const productinfo = req.body.productinfo;
        const firstname = req.body.firstname;
        const email = req.body.email;
        const receivedHash = req.body.hash;
        
        const hashString = `${PAYUMONEY_SALT}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${PAYUMONEY_KEY}`;
        const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');

        if (status !== 'success' || receivedHash !== calculatedHash) {
            pendingBookings.delete(txnid);
            return res.redirect(`${FRONTEND_URL}/payment-failure.html`);
        }

        // --- Payment is VERIFIED ---
        console.log("--- HASH MATCH! Payment Verified ---");
        
        // 1. Get the real booking ID from the txnid
        const bookingInfo = pendingBookings.get(txnid);
        if (!bookingInfo) {
            throw new Error('No pending booking found for this transaction.');
        }

        const bookingId = bookingInfo.bookingId;

        // 2. Update the booking status to 'confirmed'
        await db.query(
            "UPDATE bookings SET status = 'confirmed' WHERE id = ?",
            [bookingId]
        );

        pendingBookings.delete(txnid);
        res.redirect(`${FRONTEND_URL}/payment-success.html`);

    } catch (err) {
        console.error('Payment success error:', err);
        res.redirect(`${FRONTEND_URL}/payment-failure.html`);
    }
});

// --- Start the server ---
app.listen(port, () => {
    console.log(`Backend server is running on http://localhost:${port}`);
});