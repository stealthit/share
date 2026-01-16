const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./db.sqlite', (err) => {
    if (err) {
        console.error(err.message);
        throw err;
    }
    console.log('Connected to the SQLite database.');
});

const createUserTable = `
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone_number TEXT,
    email TEXT UNIQUE,
    password TEXT,
    nickname TEXT,
    age INTEGER,
    region TEXT,
    role TEXT DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

const createStatusUpdateTable = `
CREATE TABLE IF NOT EXISTS status_updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    status_type TEXT,
    status_content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
);`;

const createGuardianshipTable = `
CREATE TABLE IF NOT EXISTS guardianships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guardian_id INTEGER,
    user_id INTEGER,
    relationship_label TEXT DEFAULT '가족',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guardian_id) REFERENCES users (id),
    FOREIGN KEY (user_id) REFERENCES users (id)
);`;

db.serialize(() => {
    db.run(createUserTable, (err) => {
        if (err) {
            console.error("Error creating users table:", err.message);
        } else {
            console.log("Users table created or already exists.");
            // Attempt to add role column if it doesn't exist (for existing DBs)
            db.run("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'USER'", (err) => { if (!err) console.log("Added role column"); });
            db.run("ALTER TABLE users ADD COLUMN email TEXT UNIQUE", (err) => { if (!err) console.log("Added email column"); });
            db.run("ALTER TABLE users ADD COLUMN password TEXT", (err) => { if (!err) console.log("Added password column"); });
            db.run("ALTER TABLE users ADD COLUMN age INTEGER", (err) => { if (!err) console.log("Added age column"); });
            db.run("ALTER TABLE users ADD COLUMN region TEXT", (err) => { if (!err) console.log("Added region column"); });
        }
    });
    db.run(createStatusUpdateTable, (err) => {
        if (err) {
            console.error("Error creating status_updates table:", err.message);
        } else {
            console.log("Status_updates table created or already exists.");
        }
    });
    db.run(createGuardianshipTable, (err) => {
        if (err) {
            console.error("Error creating guardianships table:", err.message);
        } else {
            console.log("Guardianships table created or already exists.");
            db.run("ALTER TABLE guardianships ADD COLUMN relationship_label TEXT DEFAULT '가족'", (err) => { if (!err) console.log("Added relationship_label column"); });
        }
    });
});

module.exports = db;
