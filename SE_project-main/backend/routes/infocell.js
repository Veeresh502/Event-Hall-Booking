const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { auth } = require('../middleware/auth');

// Get infocell reports
router.get('/', auth, (req, res) => {
    if (req.user.role !== 'infocell' && req.user.role !== 'super_admin') {
        return res.status(403).json({ message: 'Access denied' });
    }

    db.all('SELECT * FROM infocell_reports ORDER BY created_at DESC', [], (err, rows) => {
        if (err) {
            console.error('Error fetching reports:', err);
            return res.status(500).json({ message: 'Server error' });
        }
        res.json(rows);
    });
});

module.exports = router;
