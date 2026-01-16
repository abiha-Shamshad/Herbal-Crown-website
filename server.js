const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
// Removed body-parser, using express.json() instead
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

// Get all products
app.get('/api/products', (req, res) => {
    const category = req.query.category;
    let sql = 'SELECT * FROM products';
    const params = [];

    if (category && category !== 'all') {
        sql += ' WHERE category = ?';
        params.push(category);
    }

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json(row);
    });
});

// Create order (mock)
// Create order
app.post('/api/orders', (req, res) => {
    const { items, total, customer } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ error: 'No items in order' });
    }

    const insertOrder = `
        INSERT INTO orders (total, customer_name, customer_email, customer_address, customer_city, customer_zip, payment_method) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        total,
        customer.name,
        customer.email,
        customer.address,
        customer.city,
        customer.zip,
        customer.payment
    ];

    db.run(insertOrder, params, function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const orderId = this.lastID;
        const insertOrderItem = 'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)';

        const stmt = db.prepare(insertOrderItem);

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            items.forEach(item => {
                stmt.run(orderId, item.id, item.quantity, item.price);
            });

            stmt.finalize();

            db.run("COMMIT", (err) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                res.json({ success: true, message: 'Order placed successfully!', orderId: orderId });
            });
        });
    });
});

// Save contact message
app.post('/api/messages', (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const insertMessage = 'INSERT INTO messages (name, email, message) VALUES (?, ?, ?)';
    db.run(insertMessage, [name, email, message], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, message: 'Message sent successfully!' });
    });
});

// Get all orders (for admin)
app.get('/api/orders', (req, res) => {
    const sql = `
        SELECT o.id, o.total, o.date, 
               json_group_array(json_object('name', p.name, 'quantity', oi.quantity, 'price', oi.price)) as items
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        GROUP BY o.id
        ORDER BY o.date DESC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        // Parse the items JSON string
        const orders = rows.map(row => ({
            ...row,
            items: JSON.parse(row.items)
        }));
        res.json(orders);
    });
});

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
