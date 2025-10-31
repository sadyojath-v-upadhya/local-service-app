const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your-super-secret-key-that-no-one-knows'; // Same secret!

const adminAuth = (req, res, next) => {
    // 1. Get token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    const token = authHeader.split(' ')[1];

    try {
        // 2. Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Attach user to request
        req.user = decoded; 

        // 4. CHECK FOR ADMIN ROLE
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied. Admin-only route.' });
        }
        
        // 5. User is an admin, proceed.
        next();
    } catch (ex) {
        res.status(400).json({ error: 'Invalid token.' });
    }
};

module.exports = adminAuth;