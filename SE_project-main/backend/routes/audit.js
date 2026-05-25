const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { auth } = require('../middleware/auth');

// Get activity logs
router.get('/', auth, (req, res) => {
    if (req.user.role !== 'super_admin' && req.user.role !== 'dept_admin') {
        return res.status(403).json({ message: 'Access denied' });
    }

    const query = `
        SELECT l.*, u.name as user_name 
        FROM activity_logs l 
        LEFT JOIN users u ON l.user_id = u.id 
        ORDER BY l.timestamp DESC 
        LIMIT 100
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Error fetching activity logs:', err);
            return res.status(500).json({ message: 'Server error' });
        }
        res.json(rows);
    });
});

module.exports = router;
