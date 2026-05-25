import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import Select from '../components/UI/Select';
import reportService from '../api/reportService';

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('daily_bookings');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await reportService.getReports();
      setReports(data);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      await reportService.generateReport({
        type: reportType,
        start_date: startDate,
        end_date: endDate
      });
      alert('Report generated and sent to INFOCELL');
      fetchReports();
    } catch (error) {
      console.error('Failed to generate report:', error);
      alert('Failed to generate report');
    }
  };

  const reportTypes = [
    { value: 'daily_bookings', label: 'Daily Bookings' },
    { value: 'weekly_activity', label: 'Weekly Activity' },
    { value: 'monthly_summary', label: 'Monthly Summary' }
  ];

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1>INFOCELL Reports</h1>
        
        <div className="card" style={{marginBottom: '24px'}}>
          <h2>Generate New Report</h2>
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={reportTypes}
          />
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <Button onClick={handleGenerateReport}>Generate & Send Report</Button>
        </div>

        <h2>Report History</h2>
        {loading ? (
          <div className="spinner"></div>
        ) : (
          <div>
            {reports.map((report) => (
              <div key={report.id} className="card">
                <h3>{report.type}</h3>
                <p><strong>Period:</strong> {report.period}</p>
                <p><strong>Generated:</strong> {new Date(report.created_at).toLocaleString()}</p>
                <p><strong>Status:</strong> <span className={`status-badge status-${report.status}`}>{report.status}</span></p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;
