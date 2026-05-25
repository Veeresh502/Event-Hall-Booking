const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get all halls (filtered by role)
router.get('/', auth, (req, res) => {
  const userRole = req.user.role;

  let query = 'SELECT * FROM halls';

  // External users can only see external-bookable halls (main auditorium)
  if (userRole === 'external') {
    query += ' WHERE external_bookable = 1';
  }

  db.all(query, [], (err, halls) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }

    // Parse equipment JSON
    const hallsWithParsedEquipment = halls.map(hall => ({
      ...hall,
      equipment: hall.equipment ? JSON.parse(hall.equipment) : [],
      external_bookable: Boolean(hall.external_bookable)
    }));

    res.json(hallsWithParsedEquipment);
  });
});

// Get single hall details
router.get('/:id', auth, (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM halls WHERE id = ?', [id], (err, hall) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }

    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    // Check if external user trying to access non-external hall
    if (req.user.role === 'external' && !hall.external_bookable) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      ...hall,
      equipment: hall.equipment ? JSON.parse(hall.equipment) : [],
      external_bookable: Boolean(hall.external_bookable)
    });
  });
});

// Get events/bookings for a hall
router.get('/:id/events', auth, (req, res) => {
  const { id } = req.params;
  const { startDate, endDate } = req.query;

  let query = `
    SELECT b.*, u.name as organizer_name, h.name as hall_name
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN halls h ON b.hall_id = h.id
    WHERE b.hall_id = ?
  `;

  const params = [id];

  if (startDate && endDate) {
    query += ' AND b.start_time BETWEEN ? AND ?';
    params.push(startDate, endDate);
  }

  // Show only approved bookings to regular users, all to admins
  if (req.user.role !== 'dept_admin' && req.user.role !== 'super_admin') {
    query += ' AND b.status = "approved"';
  }

  db.all(query, params, (err, events) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  });
});

module.exports = router;
