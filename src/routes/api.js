const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const orderController = require('../controllers/orderController');
const adminController = require('../controllers/adminController');

const { requireLogin, requireAdmin } = require('../middleware/auth');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);
router.get('/auth/status', authController.status);

// Product Routes (Public)
router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProduct);

// Product Routes (Admin CRUD)
router.post('/products', requireAdmin, productController.createProduct);
router.put('/products/:id', requireAdmin, productController.updateProduct);
router.delete('/products/:id', requireAdmin, productController.deleteProduct);

// Cart Routes (Require Login)
router.get('/cart', requireLogin, orderController.getCart);
router.post('/cart', requireLogin, orderController.addToCart);
router.delete('/cart/:productId', requireLogin, orderController.removeFromCart);
router.delete('/cart', requireLogin, orderController.clearCart);

// Order Routes (Require Login)
router.post('/orders', requireLogin, orderController.createOrder);
router.get('/orders', requireLogin, orderController.getOrders);

// Admin Operation Routes (Require Admin)
router.get('/admin/stats', requireAdmin, adminController.getDashboardStats);
router.get('/admin/customers', requireAdmin, adminController.getCustomers);
router.get('/admin/orders', requireAdmin, adminController.getAllOrders);
router.put('/admin/orders/:id', requireAdmin, adminController.updateOrderStatus);
router.get('/admin/inventory', requireAdmin, adminController.getInventory);

module.exports = router;
