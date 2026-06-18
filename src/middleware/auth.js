// Authentication middleware

function requireLogin(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    
    // For API calls, return a JSON error
    if (req.path.startsWith('/api/')) {
        return res.status(401).json({ error: 'Authentication required. Please login.' });
    }
    
    // For view routing, redirect to account/login page
    res.redirect('/account.html?redirect=' + encodeURIComponent(req.originalUrl));
}

function requireAdmin(req, res, next) {
    if (req.session && req.session.userId && req.session.role === 'admin') {
        return next();
    }
    
    if (req.path.startsWith('/api/')) {
        return res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
    }
    
    res.redirect('/admin/admin-login.html?error=unauthorized');
}

module.exports = {
    requireLogin,
    requireAdmin
};
