const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { auth } = require('../middleware/auth');

// Get pending bookings for admin
router.get('/pending', auth, (req, res) => {
    // Check admin permission
    if (req.user.role !== 'dept_admin' && req.user.role !== 'super_admin') {
        return res.status(403).json({ message: 'Access denied' });
    }

    let query = `
    SELECT b.*, h.name as hall_name, h.department as hall_department, u.name as organizer_name
    FROM bookings b
    JOIN halls h ON b.hall_id = h.id
    JOIN users u ON b.user_id = u.id
    WHERE b.status = 'pending'
  `;

    const params = [];

    // Dept admin can only see pending bookings for their department
    if (req.user.role === 'dept_admin') {
        query += ` AND h.department = ?`;
        params.push(req.user.department);
    }

    query += ` ORDER BY b.start_time ASC`;

    db.all(query, params, (err, bookings) => {
        if (err) {
            console.error('Error fetching pending bookings:', err);
            return res.status(500).json({ message: 'Server error' });
        }
        res.json(bookings);
    });
});

module.exports = router;
