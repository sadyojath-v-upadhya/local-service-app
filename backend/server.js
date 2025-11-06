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

// === FIX 2: Add '/frontend' to your URL ===
const FRONTEND_URL = 'http://127.0.0.1:5500/frontend'; 

const pendingBookings = new Map();

// 2. Set up the Express app
const app = express();
const port = 3000; 

// 3. Set up middleware
app.use(cors()); 
app.use(express.json()); 
// === FIX 1: Add this line to read data from PayU's form ===
app.use(express.urlencoded({ extended: true }));

// 4. Set up MySQL database connection
// !! IMPORTANT: Replace with your own password and database name !!
const db = mysql.createPool({
    host: 'localhost',
    user: 'localservice_user', // The user you created
    password: 'your_strong_secure_password', // <-- MAKE SURE YOU HAVE FIXED THIS
    database: 'local_service_db' // The database you created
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

// 6. Create a new Booking (Customers Only)
app.post('/api/bookings', auth, async (req, res) => {
    console.log("--- BOOKING ATTEMPT RECEIVED ---"); 
    try {
        console.log("USER DATA FROM TOKEN:", req.user); 
        console.log("DATA FROM BROWSER:", req.body); 
        
        const { 
            service_id, 
            booking_time, 
            customer_phone, 
            booking_details, 
            service_price, 
            service_name 
        } = req.body;

        if (!service_price || !service_name) {
            console.error("Payment failed: service_price or service_name was missing from req.body.");
            return res.status(400).json({ error: 'Payment failed: Service data missing. Please clear your browser cache (Ctrl+Shift+R) and try again.' });
        }
        
        const customer_id = req.user.userId;
        const customer_name = req.user.full_name; 
        const customer_email = req.user.email;

        if (!customer_name || !customer_email) {
             console.error("Payment failed: full_name or email missing from token. User needs to log out and log back in.");
            return res.status(400).json({ error: 'Payment failed: User data is corrupt. Please log out, log back in, and try again.' });
        }
        
        const txnid = `booking_${Date.now()}`;
        
        // Format amount to 2 decimal places (e.g., 5000 -> "5000.00")
        const amount = parseFloat(service_price).toFixed(2); 
        
        const productinfo = service_name;
        const firstname = customer_name;
        const email = customer_email;
        const phone = customer_phone || '9999999999';
        const surl = 'http://localhost:3000/api/payment/success';
        const furl = 'http://localhost:3000/api/payment/failure';

        // Store pending booking
        pendingBookings.set(txnid, { 
            customer_id, 
            service_id, 
            booking_time, 
            customer_phone, 
            booking_details 
        });

        // --- Create the PayU HASH ---
        const hashString = `${PAYUMONEY_KEY}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${PAYUMONEY_SALT}`;
        const hash = crypto.createHash('sha512').update(hashString).digest('hex');
        console.log("Calculated Hash:", hash); 

        // --- Generate the HTML Form ---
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
        console.error('--- BOOKING PAYMENT FAILED ---:', err);
        res.status(500).json({ error: 'Server error while creating booking' });
    }
});

// 7. Get a Customer's OWN Bookings (Customers Only)
app.get('/api/bookings/my-bookings', auth, async (req, res) => {
    if (req.user.role !== 'customer') {
        return res.status(403).json({ error: 'Access denied. Not a customer.' });
    }
    try {
        const customer_id = req.user.userId;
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
        return res.status(500).json({ error: 'Server error' });
    }
});

// UPDATE a Booking Status (Providers Only)
app.put('/api/bookings/status/:id', auth, async (req, res) => {
    try {
        const providerId = req.user.userId;
        const bookingId = req.params.id;
        const { status } = req.body; 

        if (!['confirmed', 'cancelled'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status.' });
        }

        const sql = `
            UPDATE bookings b
            JOIN services s ON b.service_id = s.id
            SET b.status = ?
            WHERE b.id = ? AND s.provider_id = ?
        `;

        const [result] = await db.query(sql, [status, bookingId, providerId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Booking not found or you are not authorized to update it.' });
        }

        res.json({ message: `Booking ${status} successfully!` });

    } catch (err) {
        console.error('Update booking status error:', err);
        return res.status(500).json({ error: 'Database error' });
    }
});

// === NEW ROUTE: Payment Failure ===
app.post('/api/payment/failure', (req, res) => {
    const txnid = req.body.txnid;
    if (txnid) {
        pendingBookings.delete(txnid); // Delete the failed booking
    }
    // Redirect to the frontend URL
    res.redirect(`${FRONTEND_URL}/payment-failure.html`); 
});

// === NEW ROUTE: Payment Success ===
app.post('/api/payment/success', async (req, res) => {
    try {
        const status = req.body.status;
        const txnid = req.body.txnid;
        const amount = parseFloat(req.body.amount).toFixed(2); // Format to "5000.00"
        const productinfo = req.body.productinfo;
        const firstname = req.body.firstname;
        const email = req.body.email;
        const receivedHash = req.body.hash;

        // --- Verify the HASH ---
        // Format is: salt|status|||||||||||email|firstname|productinfo|amount|txnid|key
        
        // === THIS IS THE FINAL FIX (The Typo) ===
        const hashString = `${PAYUMONEY_SALT}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${PAYUMONEY_KEY}`;
        // === END OF FIX ===

        const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex');

        if (status !== 'success' || receivedHash !== calculatedHash) {
            // Hash mismatch or payment failed
            console.error("--- HASH MISMATCH ---");
            console.log("Received Hash:", receivedHash);
            console.log("Calculated Hash:", calculatedHash);
            console.log("Hash String:", hashString);
            
            pendingBookings.delete(txnid);
            return res.redirect(`${FRONTEND_URL}/payment-failure.html`);
        }

        // --- Payment is VERIFIED ---
        console.log("--- HASH MATCH! Payment Verified ---");
        const bookingData = pendingBookings.get(txnid);
        if (!bookingData) {
            throw new Error('No pending booking found for this transaction.');
        }

        // Save to DB
        await db.query(
            'INSERT INTO bookings (customer_id, service_id, booking_time, status, customer_phone, booking_details) VALUES (?, ?, ?, ?, ?, ?)',
            [
                bookingData.customer_id, 
                bookingData.service_id, 
                bookingData.booking_time, 
                'confirmed',
                bookingData.customer_phone, 
                bookingData.booking_details
            ]
        );

        pendingBookings.delete(txnid);
        // Redirect to the frontend URL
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