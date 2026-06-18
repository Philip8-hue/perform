# Temmys Scent - Luxury Perfume E-Commerce Platform

A fully functional, dynamic e-commerce web application for a luxury perfume boutique. It includes a dynamic customer store front, persistent cart mechanisms, customer accounts with order history, and a complete administrative control portal.

## Technology Stack

* **Frontend**: HTML5, Vanilla CSS, and native JavaScript (using the browser `fetch()` API).
* **Backend**: Node.js & Express.js.
* **Database**: SQLite (local single-file database `database.db` handled via `sqlite3` driver).
* **Session Management**: Cookie-based session tracking via `express-session`.
* **Security**: Hashed password storage using `bcryptjs`.

---

## Features

### 🛒 Customer Store Front
* **Dynamic Catalog**: Fetches and lists perfume products dynamically with search and category filtering.
* **Shopping Cart**: Guest items are stored in browser `localStorage` and automatically merged/synced to the database upon user registration or login.
* **Account Dashboard**: Customers can register, login, view their profile, and browse their historical orders.
* **Checkout Flow**: Simple checkout process compiling cart items, recording shipping addresses, and registering payment as paid.

### 👑 Administration Portal
* **Analytics Stats**: Displays total sales revenue, active orders, customer count, and total product inventory.
* **Products CRUD**: Administrators can add new luxury perfumes, edit prices/descriptions, and delete records dynamically.
* **Orders Management**: Details order line-items (products, quantities, VAT, subtotal) and updates order statuses (Pending -> Shipped -> Completed).
* **Inventory Control**: Displays stock levels, warns when items are low (<= 10 units) or out-of-stock, and hosts restock controls.
* **Customer Directory**: Displays registered users, order statistics, and total purchase values, with a mock messaging system.

---

## Getting Started Locally

### Prerequisites
* [Node.js](https://nodejs.org/) installed.

### Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Initialize and Seed the Database**:
   This seeds the database with initial products and default user accounts.
   ```bash
   node src/models/seed.js
   ```

3. **Start the Express Server**:
   ```bash
   node server.js
   ```
   The server will run at `http://localhost:3000`.

---

## Default Accounts

Use these accounts to test credentials:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@temmysscent.com` | `admin123` |
| **Customer** | `user@temmysscent.com` | `user123` |

* Admin panel access: `http://localhost:3000/admin/admin-dashboard.html`
* Storefront access: `http://localhost:3000/perfume.html`

---

## Deployment Guidelines

### Why GitHub Pages is Not Suitable
GitHub Pages only hosts static websites (HTML, CSS, JS served straight to the browser). It cannot run server-side code (Node.js) or process database files (SQLite). 

### Supported Deployment Platforms
To deploy this application live, use platforms that support running custom Node.js servers:
1. **Render** (Render Web Services)
2. **Railway**
3. **Heroku**
4. **VPS (Virtual Private Server)**: DigitalOcean, Linode, AWS EC2, or Vultr.
