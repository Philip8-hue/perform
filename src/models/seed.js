const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function seed() {
    console.log('Starting database seeding...');

    // Wait a brief moment to ensure DB file is opened and tables created
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
        // Clear existing data (optional, but good for clean state)
        await db.run('DELETE FROM users');
        await db.run('DELETE FROM products');
        
        // 1. Seed Users
        const adminPasswordHash = await bcrypt.hash('admin123', 10);
        const userPasswordHash = await bcrypt.hash('user123', 10);

        await db.run(
            `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`,
            ['System Admin', 'admin@temmysscent.com', adminPasswordHash, 'admin']
        );
        console.log('Admin user seeded: admin@temmysscent.com / admin123');

        await db.run(
            `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`,
            ['Jane Doe', 'user@temmysscent.com', userPasswordHash, 'customer']
        );
        console.log('Customer user seeded: user@temmysscent.com / user123');

        // 2. Seed Products
        const products = [
            {
                name: 'Midnight Rose',
                description: 'A sophisticated blend of luxury red roses and rich warm amber notes, capturing the essence of timeless elegance.',
                price: 120.0,
                category: 'Eau de Parfum',
                stock_quantity: 50,
                image_url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Ocean Breeze',
                description: 'A refreshing fragrance capturing the essence of marine elements, wild mint, and sea salt.',
                price: 95.0,
                category: 'Eau de Toilette',
                stock_quantity: 40,
                image_url: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Amber Woods',
                description: 'An earthy blend of dark cedar wood, rich spices, and sensual golden amber for a warm presence.',
                price: 135.0,
                category: 'Eau de Parfum',
                stock_quantity: 30,
                image_url: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Citrus Bloom',
                description: 'A vibrant blend of fresh Italian bergamot, sweet orange blossom, and a hint of white musk.',
                price: 85.0,
                category: 'Eau de Cologne',
                stock_quantity: 25,
                image_url: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80'
            }
        ];

        for (const prod of products) {
            await db.run(
                `INSERT INTO products (name, description, price, category, stock_quantity, image_url) VALUES (?, ?, ?, ?, ?, ?)`,
                [prod.name, prod.description, prod.price, prod.category, prod.stock_quantity, prod.image_url]
            );
        }
        console.log('Mock products seeded.');

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err.message);
        process.exit(1);
    }
}

seed();
