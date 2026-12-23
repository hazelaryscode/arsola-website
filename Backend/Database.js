const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'arsola.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Gagal terhubung ke database SQLite:', err.message);
  } else {
    console.log('Terhubung ke database SQLite (arsola.db)');
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        company TEXT,
        email TEXT NOT NULL,
        phone TEXT,
        division TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS divisions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        icon TEXT NOT NULL,
        items TEXT NOT NULL,
        image_url TEXT NOT NULL
      )
    `, () => {
      db.get('SELECT COUNT(*) AS count FROM divisions', (err, row) => {
        if (row && row.count === 0) {
          const stmt = db.prepare('INSERT INTO divisions (title, icon, items, image_url) VALUES (?, ?, ?, ?)');
          const initialDivisions = [
            [
              'Engineering & Industrial System Integration',
              'fa-gears',
              JSON.stringify([
                'Engineering Consulting',
                'Automation & Robot Integration',
                'Industrial System Installation'
              ]),
              'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80'
            ],
            [
              'Electrical & Power Solutions',
              'fa-bolt',
              JSON.stringify([
                'Electrical Installation',
                'Generator Supply & Installation (20 - 500 kVA)',
                'ATS / AMF System'
              ]),
              'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80'
            ],
            [
              'Painting System & Robot Integration',
              'fa-spray-can-sparkles',
              JSON.stringify([
                'Painting Booth & Water Curtain',
                'Powder Coating System',
                'Robotic Painting Integration'
              ]),
              'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80'
            ],
            [
              'Civil Construction',
              'fa-building',
              JSON.stringify([
                'Industrial Building',
                'Infrastructure & Renovation',
                'Facility Improvement'
              ]),
              'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80'
            ],
            [
              'Trading, Procurement & Supply',
              'fa-boxes-stacked',
              JSON.stringify([
                'Industrial Equipment',
                'Mechanical & Electrical Parts',
                'Project Material Supply'
              ]),
              'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'
            ],
            [
              'MICE & Transportation',
              'fa-users-gear',
              JSON.stringify([
                'Meetings, Incentive, Convention',
                'Exhibition & Corporate Events',
                'Transportation Services'
              ]),
              'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80'
            ]
          ];
          initialDivisions.forEach(div => stmt.run(div));
          stmt.finalize();
          console.log('Data awal 6 divisi bisnis berhasil dimasukkan.');
        }
      });
    });
  });
}

module.exports = db;