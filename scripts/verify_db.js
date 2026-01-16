const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
    db.all("SELECT * FROM messages", (err, rows) => {
        if (err) {
            console.error(err);
        } else {
            console.log('Messages in DB:', rows);
        }
    });
});

db.close();
