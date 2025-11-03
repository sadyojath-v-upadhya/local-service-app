// 1. Import all necessary packages
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Import Middleware
const authMiddleware = require('./middleware/auth');
const adminAuth = require('./middleware/adminAuth');

// 2. Set up the Express app
const app = express();
const port = 3000; // You can use any port you like

// 3. Set up middleware
app.use(cors()); // Allows your frontend to talk to your backend
app.use(express.json()); // Allows the server to understand JSON data sent in requests

// 4. Set up MySQL database connection
// !! IMPORTANT: Replace with your own password and database name !!
const db = mysql.createPool({
    host: 'localhost',
    user: 'localservice_user', // The user you created
    password: 'your_strong_secure_password', // The password you set
    database: 'local_service_db' // The database you created
}).promise(); // Using .promise() lets us use modern async/await syntax

// 5. Define JWT Secret Key
const JWT_SECRET = 'your-super-secret-key-that-no-one-knows'; // Change this!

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

        const payload = { userId: user.id, email: user.email, role: user.role };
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
        const { category } = req.query; 

        let sql = `
            SELECT 
                services.id, 
                services.service_name, 
                services.description, 
                services.price, 
                services.category, 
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
        
        const [services] = await db.query(sql, params);
        res.status(200).json(services);

    } catch (err) {
        console.error('Get all services error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});


// --- PROTECTED API Endpoints (Require a valid token) ---

// 3. Create a new Service (Providers Only)
app.post('/api/services', authMiddleware, async (req, res) => {
    if (req.user.role !== 'provider') {
        return res.status(403).json({ error: 'Access denied. Only providers can create services.' });
    }
    try {
        const { service_name, description, price, category } = req.body;
        const provider_id = req.user.userId;

        if (!service_name || !price || !category) {
            return res.status(400).json({ error: 'Service name, price, and category are required.' });
        }
        // Updated category validation
        // This is in your app.post('/api/services', ...) route
if (!['event-lifestyle', 'home-assistance', 'moving-delivery', 'education-training', 'home-maintenance'].includes(category)) {
    return res.status(400).json({ error: 'Invalid category.' });
}

        await db.query(
            'INSERT INTO services (provider_id, service_name, description, price, category) VALUES (?, ?, ?, ?, ?)',
            [provider_id, service_name, (description || ''), price, category]
        );
        res.status(201).json({ message: 'Service created successfully!' });
    } catch (err) {
        console.error('Service creation error:', err);
        res.status(500).json({ error: 'Server error while creating service' });
    }
});

// 4. Get a Provider's OWN Services (Providers Only)
app.get('/api/services/my-services', authMiddleware, async (req, res) => {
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
app.post('/api/bookings', authMiddleware, async (req, res) => {
    if (req.user.role !== 'customer') {
        return res.status(403).json({ error: 'Access denied. Only customers can make bookings.' });
    }
    try {
        const { service_id, booking_time } = req.body;
        const customer_id = req.user.userId;

        if (!service_id || !booking_time) {
            return res.status(400).json({ error: 'Service ID and booking time are required.' });
        }
        
        await db.query(
            'INSERT INTO bookings (customer_id, service_id, booking_time, status) VALUES (?, ?, ?, ?)',
            [customer_id, service_id, booking_time, 'pending']
        );
        res.status(201).json({ message: 'Service booked successfully!' });
    } catch (err) {
        console.error('Booking creation error:', err);
        res.status(500).json({ error: 'Server error while creating booking' });
    }
});

// 7. Get a Customer's OWN Bookings (Customers Only)
app.get('/api/bookings/my-bookings', authMiddleware, async (req, res) => {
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

// 8. Get All Users (Admin Only)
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

// 9. Get All Bookings (Admin Only)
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
// --- ADD THIS TO YOUR backend/server.js ---

// Make sure you have imported your auth middleware at the top
const auth = require('./middleware/auth');

// ... (your other app.get, app.post routes) ...

// DELETE a service (for providers)
// DELETE a service (for providers) - ASYNC/AWAIT VERSION
app.delete('/api/services/:id', auth, async (req, res) => { // Added 'async'
    try { // Added 'try'
        const serviceId = req.params.id;
        const providerId = req.user.userId; // Get provider ID from auth token

        const sql = 'DELETE FROM services WHERE id = ? AND provider_id = ?';
        
        // Use 'await' and get the result
        const [result] = await db.query(sql, [serviceId, providerId]); // Used 'await'

        if (result.affectedRows === 0) {
            // This means no service was found, or the provider didn't own it
            return res.status(404).json({ error: 'Service not found or you are not authorized to delete it.' });
        }

        // Success! Send a JSON confirmation
        res.json({ message: 'Service deleted successfully' });

    } catch (err) { // Added 'catch'
        console.error('Error deleting service:', err);
        // Send a JSON error
        return res.status(500).json({ error: 'Database error' });
    }
});
// --- ADD THIS TO backend/server.js ---

// UPDATE a service (Providers Only)
// This responds to a PUT request
app.put('/api/services/:id', auth, async (req, res) => {
    try {
        const serviceId = req.params.id;
        const providerId = req.user.userId;
        const { service_name, description, price, category } = req.body;

        if (!service_name || !price || !category) {
            return res.status(400).json({ error: 'Service name, price, and category are required.' });
        }

        const sql = `
            UPDATE services 
            SET 
                service_name = ?, 
                description = ?, 
                price = ?, 
                category = ?
            WHERE 
                id = ? AND provider_id = ?
        `;
        
        const [result] = await db.query(sql, [
            service_name,
            description,
            price,
            category,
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
// --- ADD THIS TO backend/server.js ---

// GET a Provider's OWN Bookings (Providers Only)
app.get('/api/bookings/provider', auth, async (req, res) => {
    try {
        const providerId = req.user.userId; // Get provider ID from token

        // This query joins bookings with services and customer users
        const sql = `
            SELECT 
                bookings.id,
                bookings.booking_time,
                bookings.status,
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

// --- ADD THIS TO backend/server.js ---

// UPDATE a Booking Status (Providers Only)
// This lets a provider confirm or cancel a booking
app.put('/api/bookings/status/:id', auth, async (req, res) => {
    try {
        const providerId = req.user.userId;
        const bookingId = req.params.id;
        const { status } = req.body; // Expecting { "status": "confirmed" } or { "status": "cancelled" }

        if (!['confirmed', 'cancelled'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status.' });
        }

        // This is a complex but secure query. It joins the tables to ensure
        // that the provider (from the token) actually owns the service
        // that this booking is for. A provider can't cancel another provider's booking.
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


// --- Start the server ---
app.listen(port, () => {
    console.log(`Backend server is running on http://localhost:${port}`);
});