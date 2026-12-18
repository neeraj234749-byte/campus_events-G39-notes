import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import db from './database.js';

const app = express();
const PORT = 5000;
const SECRET_KEY = 'super-secret-assignment-key';

app.use(cors());
app.use(express.json());

// Middleware to protect routes (Negative scenario: Unauthorized access)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. Please log in.' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired session. Please log in again.' });
    }
    req.user = user;
    next();
  });
};

// Route 1: Login API
app.post('/api/login', (req, res) => {
  const { userid, password } = req.body;

  // Negative scenario: Empty fields
  if (!userid || !password) {
    return res.status(400).json({ message: 'User ID and Password are required.' });
  }

  db.get('SELECT * FROM cuser WHERE userid = ?', [userid.trim()], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Internal server error.' });
    }
    // Negative scenario: Invalid user or wrong password
    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid User ID or Password.' });
    }

    const token = jwt.sign({ userid: user.userid }, SECRET_KEY, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token, userid: user.userid });
  });
});

// Route 2: Get all resources
app.get('/api/resources', authenticateToken, (req, res) => {
  db.all('SELECT * FROM resource', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to retrieve resources.' });
    }
    // Convert SQLite 0/1 back to strict booleans
    const formatted = rows.map((row) => ({
      ...row,
      availability: Boolean(row.availability),
    }));
    res.json(formatted);
  });
});

// Route 3: Update resource availability
app.put('/api/resources/:id', authenticateToken, (req, res) => {
  const resourceId = parseInt(req.params.id, 10);
  const { availability } = req.body;

  // Negative scenario: Invalid payload
  if (typeof availability !== 'boolean') {
    return res.status(400).json({ message: 'Availability must be a boolean (true/false).' });
  }

  db.run(
    'UPDATE resource SET availability = ? WHERE resourceId = ?',
    [availability ? 1 : 0, resourceId],
    function (err) {
      if (err) {
        return res.status(500).json({ message: 'Database error while updating resource.' });
      }
      // Negative scenario: Resource ID does not exist
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Resource not found.' });
      }
      res.json({ message: 'Resource updated successfully', resourceId, availability });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
