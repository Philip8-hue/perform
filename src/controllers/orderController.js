const db = require('../config/db');

// --- Cart Operations ---

exports.getCart = async (req, res) => {
    const userId = req.session.userId;
    try {
        const items = await db.all(
            `SELECT c.*, p.name, p.price, p.image_url, p.category 
             FROM cart_items c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [userId]
        );
        res.status(200).json(items);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve cart: ' + err.message });
    }
};

exports.addToCart = async (req, res) => {
    const userId = req.session.userId;
    const { productId, quantity } = req.body;
    
    if (!productId || !quantity) {
        return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    try {
        // Verify product exists
        const product = await db.get('SELECT id, stock_quantity FROM products WHERE id = ?', [productId]);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        // Check if item already in cart
        const existing = await db.get('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
        
        let newQty = quantity;
        if (existing) {
            newQty = existing.quantity + quantity;
            if (newQty <= 0) {
                await db.run('DELETE FROM cart_items WHERE id = ?', [existing.id]);
                return res.status(200).json({ message: 'Item removed from cart' });
            }
            await db.run('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQty, existing.id]);
        } else {
            if (newQty <= 0) {
                return res.status(400).json({ error: 'Quantity must be greater than zero' });
            }
            await db.run(
                'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
                [userId, productId, newQty]
            );
        }

        res.status(200).json({ message: 'Cart updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update cart: ' + err.message });
    }
};

exports.removeFromCart = async (req, res) => {
    const userId = req.session.userId;
    const { productId } = req.params;

    try {
        await db.run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
        res.status(200).json({ message: 'Item removed from cart' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to remove item: ' + err.message });
    }
};

exports.clearCart = async (req, res) => {
    const userId = req.session.userId;
    try {
        await db.run('DELETE FROM cart_items WHERE user_id = ?', [userId]);
        res.status(200).json({ message: 'Cart cleared' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to clear cart: ' + err.message });
    }
};

// --- Order Operations ---

exports.createOrder = async (req, res) => {
    const userId = req.session.userId;
    const { shippingAddress } = req.body;

    if (!shippingAddress) {
        return res.status(400).json({ error: 'Shipping address is required' });
    }

    try {
        // Get cart items
        const cartItems = await db.all(
            `SELECT c.product_id, c.quantity, p.price, p.stock_quantity, p.name
             FROM cart_items c 
             JOIN products p ON c.product_id = p.id 
             WHERE c.user_id = ?`,
            [userId]
        );

        if (cartItems.length === 0) {
            return res.status(400).json({ error: 'Cannot checkout with an empty cart' });
        }

        // Validate stock
        for (const item of cartItems) {
            if (item.quantity > item.stock_quantity) {
                return res.status(400).json({ error: `Insufficient stock for product: ${item.name}. Available: ${item.stock_quantity}` });
            }
        }

        // Calculate total
        let totalAmount = 0;
        cartItems.forEach(item => {
            totalAmount += item.price * item.quantity;
        });

        // Insert Order
        const orderResult = await db.run(
            `INSERT INTO orders (user_id, status, total_amount, shipping_address) VALUES (?, ?, ?, ?)`,
            [userId, 'pending', totalAmount, shippingAddress]
        );
        const orderId = orderResult.id;

        // Insert Order Items and update stock
        for (const item of cartItems) {
            await db.run(
                `INSERT INTO order_items (order_id, product_id, quantity, price_per_unit) VALUES (?, ?, ?, ?)`,
                [orderId, item.product_id, item.quantity, item.price]
            );

            // Deduct stock
            await db.run(
                `UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?`,
                [item.quantity, item.product_id]
            );
        }

        // Clear cart
        await db.run('DELETE FROM cart_items WHERE user_id = ?', [userId]);

        res.status(201).json({ message: 'Order created successfully', orderId, totalAmount });
    } catch (err) {
        res.status(500).json({ error: 'Checkout failed: ' + err.message });
    }
};

exports.getOrders = async (req, res) => {
    const userId = req.session.userId;
    try {
        const orders = await db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        
        // Load items for each order
        for (let i = 0; i < orders.length; i++) {
            const items = await db.all(
                `SELECT oi.*, p.name, p.image_url 
                 FROM order_items oi 
                 JOIN products p ON oi.product_id = p.id 
                 WHERE oi.order_id = ?`,
                [orders[i].id]
            );
            orders[i].items = items;
        }

        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve orders: ' + err.message });
    }
};
