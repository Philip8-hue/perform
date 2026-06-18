const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const apiRoutes = require('./src/routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessions configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'temmys-scent-luxury-secret-key-12345',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 1 day
    }
}));

// Route Guard to secure static admin HTML pages
app.use((req, res, next) => {
    const filePath = req.path;
    
    // Check if user is trying to access admin pages
    if (filePath.startsWith('/admin/') && !filePath.includes('admin-login.html')) {
        if (!req.session || !req.session.userId || req.session.role !== 'admin') {
            return res.redirect('/admin/admin-login.html?error=unauthorized');
        }
    }
    next();
});

// API Routes
app.use('/api', apiRoutes);

// Serve Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to serving perfume.html for root path
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'perfume.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
