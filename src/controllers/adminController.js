const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
    try {
        const totalSalesResult = await db.get("SELECT SUM(total_amount) as sales FROM orders WHERE status = 'completed' OR status = 'shipped'");
        const totalOrdersResult = await db.get("SELECT COUNT(id) as count FROM orders");
        const totalCustomersResult = await db.get("SELECT COUNT(id) as count FROM users WHERE role = 'customer'");
        const totalProductsResult = await db.get("SELECT COUNT(id) as count FROM products");

        const recentOrders = await db.all(
            `SELECT o.*, u.name as customer_name 
             FROM orders o 
             LEFT JOIN users u ON o.user_id = u.id 
             ORDER BY o.created_at DESC LIMIT 5`
        );

        // Load items for recent orders
        for (let i = 0; i < recentOrders.length; i++) {
            recentOrders[i].items = await db.all(
                `SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
                [recentOrders[i].id]
            );
        }

        res.status(200).json({
            sales: totalSalesResult.sales || 0,
            ordersCount: totalOrdersResult.count || 0,
            customersCount: totalCustomersResult.count || 0,
            productsCount: totalProductsResult.count || 0,
            recentOrders
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve admin stats: ' + err.message });
    }
};

exports.getCustomers = async (req, res) => {
    try {
        const customers = await db.all('SELECT id, name, email, created_at FROM users WHERE role = ? ORDER BY created_at DESC', ['customer']);
        
        // Add order counts for each customer
        for (let i = 0; i < customers.length; i++) {
            const countRes = await db.get('SELECT COUNT(id) as count, SUM(total_amount) as totalSpent FROM orders WHERE user_id = ?', [customers[i].id]);
            customers[i].ordersCount = countRes.count || 0;
            customers[i].totalSpent = countRes.totalSpent || 0;
        }

        res.status(200).json(customers);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve customers: ' + err.message });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const orders = await db.all(
            `SELECT o.*, u.name as customer_name, u.email as customer_email 
             FROM orders o 
             LEFT JOIN users u ON o.user_id = u.id 
             ORDER BY o.created_at DESC`
        );

        for (let i = 0; i < orders.length; i++) {
            orders[i].items = await db.all(
                `SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
                [orders[i].id]
            );
        }

        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve orders: ' + err.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: 'Status is required' });
    }

    try {
        const order = await db.get('SELECT id FROM orders WHERE id = ?', [id]);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        await db.run('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.status(200).json({ message: 'Order status updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update order: ' + err.message });
    }
};

exports.getInventory = async (req, res) => {
    try {
        const inventory = await db.all('SELECT id, name, category, price, stock_quantity FROM products ORDER BY stock_quantity ASC');
        res.status(200).json(inventory);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve inventory: ' + err.message });
    }
};
