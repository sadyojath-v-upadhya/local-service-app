const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your-super-secret-key-that-no-one-knows'; // Must be the same as in server.js!

const authMiddleware = (req, res, next) => {
    // 1. Get the token from the request header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1]; // "Bearer TOKEN" -> "TOKEN"

    try {
        // 2. Verify the token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Attach the user's info to the request object
        req.user = decoded; // This will add { userId, email, role } to req
        
        // 4. Pass control to the next function (the endpoint)
        next();
    } catch (ex) {
        res.status(400).json({ error: 'Invalid token.' });
    }
};

module.exports = authMiddleware;