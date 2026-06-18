const db = require('../config/db');

exports.getProducts = async (req, res) => {
    try {
        const { search, category } = req.query;
        let sql = 'SELECT * FROM products';
        const params = [];

        const conditions = [];
        if (category) {
            conditions.push('category = ?');
            params.push(category);
        }
        if (search) {
            conditions.push('(name LIKE ? OR description LIKE ?)');
            params.push(`%${search}%`, `%${search}%`);
        }

        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }

        const products = await db.all(sql, params);
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve products: ' + err.message });
    }
};

exports.getProduct = async (req, res) => {
    try {
        const product = await db.get('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.status(200).json(product);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve product: ' + err.message });
    }
};

exports.createProduct = async (req, res) => {
    const { name, description, price, category, stock_quantity, image_url } = req.body;
    if (!name || price === undefined || !category) {
        return res.status(400).json({ error: 'Name, price, and category are required' });
    }

    try {
        const result = await db.run(
            `INSERT INTO products (name, description, price, category, stock_quantity, image_url) VALUES (?, ?, ?, ?, ?, ?)`,
            [name, description, price, category, stock_quantity || 0, image_url || '']
        );
        res.status(201).json({ message: 'Product created successfully', productId: result.id });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create product: ' + err.message });
    }
};

exports.updateProduct = async (req, res) => {
    const { name, description, price, category, stock_quantity, image_url } = req.body;
    const { id } = req.params;

    if (!name || price === undefined || !category) {
        return res.status(400).json({ error: 'Name, price, and category are required' });
    }

    try {
        const product = await db.get('SELECT id FROM products WHERE id = ?', [id]);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        await db.run(
            `UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock_quantity = ?, image_url = ? WHERE id = ?`,
            [name, description, price, category, stock_quantity || 0, image_url || '', id]
        );
        res.status(200).json({ message: 'Product updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update product: ' + err.message });
    }
};

exports.deleteProduct = async (req, res) => {
    const { id } = req.params;
    try {
        const product = await db.get('SELECT id FROM products WHERE id = ?', [id]);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        await db.run('DELETE FROM products WHERE id = ?', [id]);
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete product: ' + err.message });
    }
};
