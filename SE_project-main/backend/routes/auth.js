const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Log activity
    db.run(
      'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
      [user.id, 'LOGIN', `User logged in from ${req.ip}`]
    );

    // Return user data (without password)
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      },
      token
    });
  });
});

// Register
router.post('/register', async (req, res) => {
  const { name, email, password, role, department, phone } = req.body;

  if (!name || !email || !password || !role || !phone) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  // Check if user already exists
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }

    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert new user
    const sql = `INSERT INTO users (name, email, password, role, department, phone) VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [name, email, hashedPassword, role, department, phone], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error registering user' });
      }

      const userId = this.lastID;

      // Create JWT token
      const token = jwt.sign(
        { userId: userId, email: email, role: role },
        process.env.JWT_SECRET || 'your_jwt_secret', // Fallback if env not set
        { expiresIn: '24h' }
      );

      // Log activity
      db.run(
        'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
        [userId, 'REGISTER', `New user registered: ${email}`]
      );

      res.status(201).json({
        user: {
          id: userId,
          name,
          email,
          role,
          department,
          phone
        },
        token
      });
    });
  });
});

module.exports = router;
