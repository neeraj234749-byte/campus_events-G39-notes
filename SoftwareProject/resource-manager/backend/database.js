import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./app.db', (err) => {
  if (err) console.error('Database connection error:', err.message);
  else console.log('Connected to SQLite database.');
});

db.serialize(() => {
  // 1. Create cuser table
  db.run(`
    CREATE TABLE IF NOT EXISTS cuser (
      userid TEXT PRIMARY KEY,
      password TEXT NOT NULL
    )
  `);

  // Seed cuser data
  db.run(`INSERT OR IGNORE INTO cuser (userid, password) VALUES ('A', 'A@123')`);
  db.run(`INSERT OR IGNORE INTO cuser (userid, password) VALUES ('B', 'B@123')`);

  // 2. Create resource table (SQLite stores Booleans as 0 and 1)
  db.run(`
    CREATE TABLE IF NOT EXISTS resource (
      resourceId INTEGER PRIMARY KEY,
      resourcename TEXT NOT NULL,
      availability BOOLEAN NOT NULL
    )
  `);

  // Seed resource data
  db.run(`INSERT OR IGNORE INTO resource (resourceId, resourcename, availability) VALUES (1, 'PressureSensor', 0)`);
  db.run(`INSERT OR IGNORE INTO resource (resourceId, resourcename, availability) VALUES (2, 'TemparatureSensor', 1)`);
});

export default db;
