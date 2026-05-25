import apiClient from './apiClient';

const reportService = {
  // Get audit logs - booking history
  getBookingHistory: async (filters = {}) => {
    const response = await apiClient.get('/audit/bookings', { params: filters });
    return response.data;
  },

  // Get activity logs
  getActivityLogs: async (filters = {}) => {
    const response = await apiClient.get('/audit/activity', { params: filters });
    return response.data;
  },

  // Generate and send report to INFOCELL
  generateReport: async (reportData) => {
    const response = await apiClient.post('/infocell/reports', reportData);
    return response.data;
  },

  // Get list of reports
  getReports: async () => {
    const response = await apiClient.get('/infocell/reports');
    return response.data;
  },

  // Export audit logs
  exportAuditLogs: async (format = 'csv', filters = {}) => {
    const response = await apiClient.get('/audit/export', {
      params: { format, ...filters },
      responseType: 'blob'
    });
    return response.data;
  }
};

export default reportService;
