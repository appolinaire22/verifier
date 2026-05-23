const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // Enter your MySQL password here
  database: 'login'
});

// Connect to MySQL
connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err.stack);
    return;
  }
  console.log('Connected to MySQL');

  // Create users table if it doesn't exist
  connection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating table:', err);
    else console.log('Users table ready');
  });
});

// --- CRUD OPERATIONS ---

// 1. CREATE (POST)
app.post('/users', (req, res) => {
  const { full_name, location, email } = req.body;
  if (!full_name || !location || !email) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  const query = 'INSERT INTO users (full_name, location, email) VALUES (?, ?, ?)';
  connection.query(query, [full_name, location, email], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId, full_name, location, email });
  });
});

// 2. READ ALL (GET)
app.get('/users', (req, res) => {
  connection.query('SELECT * FROM users ORDER BY id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json(results);
  });
});

// 3. UPDATE (PUT)
app.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { full_name, location, email } = req.body;
  
  const query = 'UPDATE users SET full_name=?, location=?, email=? WHERE id=?';
  connection.query(query, [full_name, location, email, id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ message: 'User updated successfully' });
  });
});

// 4. DELETE (DELETE)
app.delete('/users/:id', (req, res) => {
  const { id } = req.params;
  connection.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ message: 'User deleted successfully' });
  });
});

// Start server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});