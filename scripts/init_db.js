const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const products = [
    {
        name: 'Herbal Crown',
        price: 2000,
        category: 'oils',
        image: 'assets/images/hair_oil.png',
        description: 'Anti-Dandruff & Hair Fall Solution. Crown your hair with natural care!'
    }
];

db.serialize(() => {
    // Drop existing tables to clear old data
    db.run("DROP TABLE IF EXISTS products");

    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL,
        category TEXT,
        image TEXT,
        description TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total REAL,
        date TEXT DEFAULT CURRENT_TIMESTAMP,
        customer_name TEXT,
        customer_email TEXT,
        customer_address TEXT,
        customer_city TEXT,
        customer_zip TEXT,
        payment_method TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        price REAL,
        FOREIGN KEY(order_id) REFERENCES orders(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT,
        message TEXT,
        date TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    const stmt = db.prepare("INSERT INTO products (name, price, category, image, description) VALUES (?, ?, ?, ?, ?)");
    products.forEach(product => {
        stmt.run(product.name, product.price, product.category, product.image, product.description);
    });
    stmt.finalize();

    console.log('Database re-initialized: Old data cleared, new product added.');
});



db.close();
