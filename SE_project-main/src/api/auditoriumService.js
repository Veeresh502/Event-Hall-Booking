import apiClient from './apiClient';

// Mock data for testing without backend
const mockHalls = [
  {
    id: 1,
    name: 'KLE Tech Main Auditorium',
    type: 'auditorium',
    capacity: 485,
    location: 'Main Block, Ground Floor',
    department: null,
    equipment: ['Projector', 'Sound System', 'Microphone', 'Stage Lighting'],
    image_url: '/assets/main_auditorium.jpeg',
    external_bookable: true
  },
  {
    id: 2,
    name: 'Architecture Seminar Hall',
    type: 'seminar_hall',
    capacity: 167,
    location: 'Architecture Block',
    department: 'Architecture',
    equipment: ['Projector', 'Microphone', 'Speakers', 'Audio player', 'Whiteboard'],
    image_url: '/assets/architecture_seminar_hall.jpeg',
    external_bookable: false
  },
  {
    id: 3,
    name: 'Civil Seminar Hall (old Energy)',
    type: 'seminar_hall',
    capacity: 80,
    location: 'Civil Block',
    department: 'Civil Engineering',
    equipment: ['Projector', 'Whiteboard'],
    image_url: '/assets/civil_seminar_hall.jpeg',
    external_bookable: false
  },
  {
    id: 4,
    name: 'SMSR Seminar Hall',
    type: 'seminar_hall',
    capacity: 150,
    location: 'MBA Block',
    department: 'MBA',
    equipment: ['Projector', 'Microphone', 'Speakers', 'Audio player', 'Whiteboard'],
    image_url: '/assets/smsr_seminar_hall.jpeg',
    external_bookable: false
  },
  {
    id: 5,
    name: 'Mechanical Seminar Hall',
    type: 'seminar_hall',
    capacity: 120,
    location: 'Mechanical Block',
    department: 'Mechanical',
    equipment: ['Projector', 'Microphone', 'Speakers', 'Audio player', 'Whiteboard'],
    image_url: '/assets/mech_seminar_hall.jpeg',
    external_bookable: false
  },
  {
    id: 6,
    name: 'Electronic and Comunication Seminar Hall',
    type: 'seminar_hall',
    capacity: 150,
    location: 'EC Block',
    department: 'Electronics & Communication',
    equipment: ['Projector', 'Audio System'],
    image_url: '/assets/ec_seminar_hall.jpeg',
    external_bookable: false
  }
];

const auditoriumService = {
  // Get all auditoriums/halls (filtered by role on backend)
  getAllAuditoriums: async () => {
    try {
      const response = await apiClient.get('/auditoriums');
      return response.data;
    } catch (error) {
      // Return mock data if backend not available
      console.log('Using mock data for halls');
      return mockHalls;
    }
  },

  // Get single auditorium details
  getAuditoriumById: async (id) => {
    try {
      const response = await apiClient.get(`/auditoriums/${id}`);
      return response.data;
    } catch (error) {
      console.log('Using mock data for hall details');
      return mockHalls.find(h => h.id === parseInt(id)) || mockHalls[0];
    }
  },

  // Get events/bookings for a specific hall
  getAuditoriumEvents: async (id, startDate, endDate) => {
    try {
      const response = await apiClient.get(`/auditoriums/${id}/events`, {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.log('Using mock data for events');

      // Fetch from localStorage to match bookingService
      const STORAGE_KEY = 'booking_system_data_v2';
      let bookings = [];
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          bookings = JSON.parse(stored);
        }
      } catch (e) {
        console.error('Error reading bookings from localStorage', e);
      }

      // Filter by hall_id
      const hallEvents = bookings.filter(b => b.hall_id === parseInt(id));

      // Filter by date range if provided (optional but good for performance)
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        return hallEvents.filter(event => {
          const eventDate = new Date(event.start_time);
          return eventDate >= start && eventDate <= end;
        });
      }

      return hallEvents;
    }
  },

  // Create a new auditorium (Super Admin only)
  createAuditorium: async (hallData) => {
    try {
      const response = await apiClient.post('/auditoriums', hallData);
      return response.data;
    } catch (error) {
      console.error('Error creating auditorium:', error);
      throw error;
    }
  }
};

export default auditoriumService;
