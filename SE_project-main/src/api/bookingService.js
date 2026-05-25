import apiClient from './apiClient';

const STORAGE_KEY = 'booking_system_data_v2';

// Default mock bookings data (used if localStorage is empty)
const defaultMockBookings = [
  {
    id: 1,
    hall_id: 1,
    hall_name: 'KLE Tech Main Auditorium',
    event_name: 'Tech Fest 2024',
    organizer_name: 'Student Council',
    start_time: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    end_time: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000).toISOString(),
    expected_audience: 450,
    booking_reason: 'Annual technical festival with workshops and competitions',
    equipment_needed: 'Projector, Sound System, Stage Lighting',
    status: 'pending_hod', // Changed to specific status
    approval_type: 'hod',
    contact_number: '9876543210',
    contact_email: 'student@kletech.ac.in',
    user_id: 1
  },
  {
    id: 2,
    hall_id: 1,
    hall_name: 'KLE Tech Main Auditorium',
    event_name: 'AI Workshop',
    organizer_name: 'CS Department',
    start_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    end_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(),
    expected_audience: 80,
    booking_reason: 'Workshop on Artificial Intelligence and Machine Learning',
    equipment_needed: 'Projector, Whiteboard',
    status: 'approved',
    contact_number: '9876543211',
    contact_email: 'cs@kletech.ac.in',
    user_id: 2
  },
  {
    id: 3,
    hall_id: 1,
    hall_name: 'KLE Tech Main Auditorium',
    event_name: 'Cultural Night',
    organizer_name: 'Cultural Committee',
    start_time: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    end_time: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(),
    expected_audience: 500,
    booking_reason: 'Annual cultural fest with performances',
    equipment_needed: 'Sound System, Stage Lighting',
    status: 'rejected',
    contact_number: '9876543212',
    contact_email: 'cultural@kletech.ac.in',
    admin_comment: 'Another event already scheduled',
    user_id: 3
  }
];

// Helper to load bookings from localStorage
const loadBookings = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultMockBookings;
  } catch (error) {
    console.error('Error loading bookings from localStorage:', error);
    return defaultMockBookings;
  }
};

// Helper to save bookings to localStorage
const saveBookings = (bookings) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch (error) {
    console.error('Error saving bookings to localStorage:', error);
  }
};

// Initialize mockBookings
let mockBookings = loadBookings();

const getHallName = (id) => {
  const halls = {
    1: 'KLE Tech Main Auditorium',
    2: 'Architecture Seminar Hall',
    3: 'Civil Seminar Hall (old Energy)',
    4: 'SMSR Seminar Hall',
    5: 'Mechanical Seminar Hall',
    6: 'Electronic and Comunication Seminar Hall'
  };
  return halls[id] || 'Unknown Hall';
};

const bookingService = {
  // Create new booking
  createBooking: async (bookingData) => {
    try {
      const response = await apiClient.post('/bookings', bookingData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.log('Mock: Booking created successfully');

      // Reload latest data before adding
      mockBookings = loadBookings();

      // Extract data from FormData
      const newBooking = {
        id: Date.now(),
        hall_id: parseInt(bookingData.get('hall_id')),
        hall_name: getHallName(parseInt(bookingData.get('hall_id'))),
        event_name: bookingData.get('event_name'),
        organizer_name: bookingData.get('organizer_name') || 'Current User',
        start_time: bookingData.get('start_time'),
        end_time: bookingData.get('end_time'),
        expected_audience: bookingData.get('expected_audience'),
        booking_reason: bookingData.get('booking_reason'),
        equipment_needed: bookingData.get('equipment_needed'),
        contact_number: bookingData.get('contact_number'),
        contact_email: bookingData.get('contact_email'),

        user_id: parseInt(bookingData.get('user_id')) || 1, // Use provided user ID or default to 1
        approval_type: bookingData.get('approval_type') || 'super_admin',
        status: (() => {
          const type = bookingData.get('approval_type');
          if (!type) return 'approved'; // Default for super_admin user (no type sent)
          if (type === 'super_admin') return 'pending_super_admin';
          if (type === 'principal' || type === 'dean') return 'pending_dean';
          return 'pending_hod';
        })()
      };

      mockBookings.push(newBooking);
      saveBookings(mockBookings);
      return { success: true, message: 'Booking submitted successfully' };
    }
  },

  // Get user's bookings
  getMyBookings: async (userId) => {
    try {
      const response = await apiClient.get('/bookings/my');
      return response.data;
    } catch (error) {
      console.log('Using mock bookings data');
      mockBookings = loadBookings(); // Ensure fresh data
      if (userId) {
        return mockBookings.filter(b => b.user_id == userId);
      }
      return [];
    }
  },

  // Get booking details
  getBookingById: async (id) => {
    try {
      const response = await apiClient.get(`/bookings/${id}`);
      return response.data;
    } catch (error) {
      console.log('Using mock booking details');
      mockBookings = loadBookings(); // Ensure fresh data
      return mockBookings.find(b => b.id === parseInt(id)) || mockBookings[0];
    }
  },

  // Approve booking (admin only)
  approveBooking: async (id, comment = '', newHallId = null) => {
    try {
      const response = await apiClient.post(`/bookings/${id}/approve`, { comment, newHallId });
      return response.data;
    } catch (error) {
      console.log('Mock: Booking approved');

      mockBookings = loadBookings(); // Ensure fresh data
      const bookingIndex = mockBookings.findIndex(b => b.id === id);

      if (bookingIndex !== -1) {
        const booking = mockBookings[bookingIndex];

        // Update hall if changed
        if (newHallId) {
          mockBookings[bookingIndex].hall_id = parseInt(newHallId);
          mockBookings[bookingIndex].hall_name = getHallName(parseInt(newHallId));
        }

        // State transition logic
        if (booking.status === 'pending_hod' || booking.status === 'pending_dean') {
          mockBookings[bookingIndex].status = 'pending_super_admin';
        } else if (booking.status === 'pending_super_admin') {
          mockBookings[bookingIndex].status = 'approved';
        }

        saveBookings(mockBookings);
      }

      return { success: true, message: 'Booking approved successfully' };
    }
  },

  // Reject booking (admin only)
  rejectBooking: async (id, comment) => {
    try {
      const response = await apiClient.post(`/bookings/${id}/reject`, { comment });
      return response.data;
    } catch (error) {
      console.log('Mock: Booking rejected');

      mockBookings = loadBookings(); // Ensure fresh data
      const bookingIndex = mockBookings.findIndex(b => b.id === id);

      if (bookingIndex !== -1) {
        mockBookings[bookingIndex].status = 'rejected';
        mockBookings[bookingIndex].admin_comment = comment;
        saveBookings(mockBookings);
      }
      return { success: true, message: 'Booking rejected' };
    }
  },

  // Get pending approvals (admin only)
  getPendingBookings: async (userRole) => {
    try {
      const response = await apiClient.get('/admin/pending');
      return response.data;
    } catch (error) {
      console.log('Using mock pending bookings for role:', userRole);

      mockBookings = loadBookings(); // Ensure fresh data

      if (userRole === 'super_admin') {
        return mockBookings.filter(b => b.status === 'pending_super_admin');
      } else if (userRole === 'dept_admin') {
        return mockBookings.filter(b => b.status === 'pending_hod');
      } else if (userRole === 'dean') {
        return mockBookings.filter(b => b.status === 'pending_dean');
      } else {
        return [];
      }
    }
  },

  // Get all bookings (public/calendar view)
  getAllBookings: async () => {
    try {
      const response = await apiClient.get('/bookings/all');
      return response.data;
    } catch (error) {
      console.log('Using mock all bookings');
      mockBookings = loadBookings(); // Ensure fresh data
      return mockBookings;
    }
  },

  // Delete booking (super_admin only)
  deleteBooking: async (id) => {
    try {
      const response = await apiClient.delete(`/bookings/${id}`);
      return response.data;
    } catch (error) {
      console.log('Mock: Booking deleted');
      mockBookings = loadBookings();
      const newBookings = mockBookings.filter(b => b.id !== parseInt(id));
      saveBookings(newBookings);
      mockBookings = newBookings;
      return { success: true, message: 'Booking deleted successfully' };
    }
  }
};

export default bookingService;
