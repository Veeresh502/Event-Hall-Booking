const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Helper function to log booking history
const logBookingHistory = (bookingId, userId, action, oldValues, newValues, comment) => {
  db.run(
    'INSERT INTO booking_history (booking_id, user_id, action, old_values, new_values, comment) VALUES (?, ?, ?, ?, ?, ?)',
    [bookingId, userId, action, JSON.stringify(oldValues), JSON.stringify(newValues), comment]
  );
};

// Create new booking
router.post('/', auth, upload.single('hod_letter'), (req, res) => {
  const {
    hall_id,
    event_name,
    start_time,
    end_time,
    expected_audience,
    booking_reason,
    equipment_needed,
    contact_number,
    contact_email
  } = req.body;

  // Validation
  if (!hall_id || !event_name || !start_time || !end_time || !expected_audience || !booking_reason || !contact_number || !contact_email) {
    return res.status(400).json({ message: 'All required fields must be filled' });
  }

  // Check 48-hour advance requirement
  const startDate = new Date(start_time);
  const now = new Date();
  const fortyEightHours = 48 * 60 * 60 * 1000;

  if (startDate - now < fortyEightHours) {
    return res.status(400).json({ message: 'Bookings must be made at least 48 hours in advance' });
  }

  // Get hall details
  db.get('SELECT * FROM halls WHERE id = ?', [hall_id], (err, hall) => {
    if (err || !hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    // Check capacity
    if (parseInt(expected_audience) > hall.capacity) {
      return res.status(400).json({
        message: `Expected audience (${expected_audience}) exceeds hall capacity (${hall.capacity})`
      });
    }

    // Check if student booking without approval letter
    if (req.user.role === 'student' && !req.file) {
      return res.status(400).json({ message: 'Event approval letter is required for students' });
    }

    // Check for overlapping bookings
    db.get(
      `SELECT * FROM bookings 
       WHERE hall_id = ? 
       AND status = 'approved' 
       AND ((start_time BETWEEN ? AND ?) OR (end_time BETWEEN ? AND ?) OR (start_time <= ? AND end_time >= ?))`,
      [hall_id, start_time, end_time, start_time, end_time, start_time, end_time],
      (err, overlap) => {
        if (overlap) {
          return res.status(409).json({ message: 'This hall is already booked for the selected time slot' });
        }

        const hodLetterUrl = req.file ? `/uploads/${req.file.filename}` : null;

        // Insert booking
        db.run(
          `INSERT INTO bookings 
           (hall_id, user_id, event_name, start_time, end_time, expected_audience, booking_reason, equipment_needed, contact_number, contact_email, hod_letter_url) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [hall_id, req.user.id, event_name, start_time, end_time, expected_audience, booking_reason, equipment_needed, contact_number, contact_email, hodLetterUrl],
          function (err) {
            if (err) {
              return res.status(500).json({ message: 'Failed to create booking' });
            }

            const bookingId = this.lastID;

            // Log booking creation
            logBookingHistory(bookingId, req.user.id, 'CREATED', {}, {
              event_name, start_time, end_time, status: 'pending'
            }, 'Booking created');

            // Log activity
            db.run(
              'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
              [req.user.id, 'BOOKING_CREATED', `Created booking #${bookingId} for ${event_name}`]
            );

            res.status(201).json({
              id: bookingId,
              message: 'Booking created successfully and is pending approval',
              status: 'pending'
            });
          }
        );
      }
    );
  });
});

// Get user's bookings
router.get('/my', auth, (req, res) => {
  db.all(
    `SELECT b.*, h.name as hall_name, h.type as hall_type
     FROM bookings b
     JOIN halls h ON b.hall_id = h.id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC`,
    [req.user.id],
    (err, bookings) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }
      res.json(bookings);
    }
  );
});

// Get all bookings for calendar (accessible to all authenticated users)
router.get('/all', auth, (req, res) => {
  db.all(
    `SELECT b.id, b.event_name, b.start_time, b.end_time, b.status, h.name as hall_name, h.type as hall_type, h.department as hall_department
     FROM bookings b
     JOIN halls h ON b.hall_id = h.id
     ORDER BY b.start_time ASC`,
    [],
    (err, bookings) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }
      res.json(bookings);
    }
  );
});

// Get booking details
router.get('/:id', auth, (req, res) => {
  db.get(
    `SELECT b.*, h.name as hall_name, h.type as hall_type, h.capacity as hall_capacity,
            u.name as organizer_name
     FROM bookings b
     JOIN halls h ON b.hall_id = h.id
     JOIN users u ON b.user_id = u.id
     WHERE b.id = ?`,
    [req.params.id],
    (err, booking) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      // Check if user has permission to view
      if (booking.user_id !== req.user.id &&
        req.user.role !== 'dept_admin' &&
        req.user.role !== 'super_admin') {
        return res.status(403).json({ message: 'Access denied' });
      }

      res.json(booking);
    }
  );
});

// Approve booking (admin only)
router.post('/:id/approve', auth, (req, res) => {
  const { comment = '' } = req.body;

  // Check admin permission
  if (req.user.role !== 'dept_admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  db.get('SELECT b.*, h.department FROM bookings b JOIN halls h ON b.hall_id = h.id WHERE b.id = ?', [req.params.id], (err, booking) => {
    if (err || !booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Dept admin can only approve bookings for their department
    if (req.user.role === 'dept_admin' && booking.department !== req.user.department) {
      return res.status(403).json({ message: 'You can only approve bookings for your department' });
    }

    db.run(
      'UPDATE bookings SET status = ?, admin_comment = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['approved', comment, req.user.id, req.params.id],
      (err) => {
        if (err) {
          return res.status(500).json({ message: 'Failed to approve booking' });
        }

        // Log history
        logBookingHistory(req.params.id, req.user.id, 'APPROVED',
          { status: booking.status },
          { status: 'approved' },
          comment
        );

        // Log activity
        db.run(
          'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
          [req.user.id, 'BOOKING_APPROVED', `Approved booking #${req.params.id}`]
        );

        res.json({ message: 'Booking approved successfully' });
      }
    );
  });
});

// Reject booking (admin only)
router.post('/:id/reject', auth, (req, res) => {
  const { comment } = req.body;

  if (!comment) {
    return res.status(400).json({ message: 'Rejection reason is required' });
  }

  // Check admin permission
  if (req.user.role !== 'dept_admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  db.get('SELECT b.*, h.department FROM bookings b JOIN halls h ON b.hall_id = h.id WHERE b.id = ?', [req.params.id], (err, booking) => {
    if (err || !booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Dept admin can only reject bookings for their department
    if (req.user.role === 'dept_admin' && booking.department !== req.user.department) {
      return res.status(403).json({ message: 'You can only reject bookings for your department' });
    }

    db.run(
      'UPDATE bookings SET status = ?, admin_comment = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['rejected', comment, req.user.id, req.params.id],
      (err) => {
        if (err) {
          return res.status(500).json({ message: 'Failed to reject booking' });
        }

        // Log history
        logBookingHistory(req.params.id, req.user.id, 'REJECTED',
          { status: booking.status },
          { status: 'rejected' },
          comment
        );

        // Log activity
        db.run(
          'INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)',
          [req.user.id, 'BOOKING_REJECTED', `Rejected booking #${req.params.id}: ${comment}`]
        );

        res.json({ message: 'Booking rejected' });
      }
    );
  });
});

module.exports = router;
