const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./Database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../Frontend')));

app.get('/api/divisions', (req, res) => {
  db.all('SELECT * FROM divisions ORDER BY id ASC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const formatted = rows.map(row => ({
      ...row,
      items: JSON.parse(row.items)
    }));
    res.json(formatted);
  });
});

app.post('/api/inquiries', (req, res) => {
  const { full_name, company, email, phone, division, message } = req.body;

  if (!full_name || !email || !division || !message) {
    return res.status(400).json({ error: 'Nama, Email, Divisi, dan Pesan wajib diisi.' });
  }

  const sql = `
    INSERT INTO inquiries (full_name, company, email, phone, division, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(sql, [full_name, company || '-', email, phone || '-', division, message], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({
      success: true,
      message: 'Terima kasih! Pesan Anda telah diterima tim ARSOLA.',
      id: this.lastID
    });
  });
});

app.get('/api/inquiries', (req, res) => {
  db.all('SELECT * FROM inquiries ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.delete('/api/inquiries/:id', (req, res) => {
  db.run('DELETE FROM inquiries WHERE id = ?', [req.params.id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, deleted: this.changes });
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../Frontend/index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../Frontend/admin.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server ARSOLA berjalan di http://localhost:${PORT}`);
  console.log(`Dashboard Admin tersedia di http://localhost:${PORT}/admin`);
});