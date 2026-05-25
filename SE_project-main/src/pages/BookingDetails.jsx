import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import bookingService from '../api/bookingService';
import './BookingDetails.css';

import { useAuth } from '../context/AuthContext';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const data = await bookingService.getBookingById(id);
      setBooking(data);
    } catch (error) {
      console.error('Failed to fetch booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this booking? This action cannot be undone.')) {
      try {
        await bookingService.deleteBooking(id);
        alert('Booking deleted successfully');
        navigate('/dashboard');
      } catch (error) {
        console.error('Failed to delete booking:', error);
        alert('Failed to delete booking');
      }
    }
  };

  return (
    <div>
      <Navbar />
      <div className="booking-details-page">
        <div className="details-header-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            ← Back
          </Button>
          {user?.role === 'super_admin' && (
            <Button variant="danger" onClick={handleDelete} style={{ backgroundColor: '#dc3545', color: 'white' }}>
              Delete Booking
            </Button>
          )}
        </div>

        {loading ? (
          <div className="spinner"></div>
        ) : booking ? (
          <div className="details-card">
            <div className="details-banner">
              <div className="banner-content">
                <h1>{booking.event_name}</h1>
                <span className="organizer-label">by {booking.organizer_name}</span>
              </div>
              <span className={`status-badge-large status-${booking.status}`}>
                {booking.status.replace('_', ' ')}
              </span>
            </div>

            <div className="details-body">
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">Location</span>
                  <span className="detail-value">{booking.hall_name}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Date</span>
                  <span className="detail-value">
                    {new Date(booking.start_time).toLocaleDateString(undefined, {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Time</span>
                  <span className="detail-value">
                    {new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {' - '}
                    {new Date(booking.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Expected Audience</span>
                  <span className="detail-value">{booking.expected_audience} people</span>
                </div>
              </div>

              {booking.booking_reason && (
                <div className="info-section">
                  <h3>Event Purpose / Reason</h3>
                  <p>{booking.booking_reason}</p>
                </div>
              )}

              {booking.equipment_needed && (
                <div className="info-section">
                  <h3>Equipment Requirements</h3>
                  <p>{booking.equipment_needed}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="error-message">Booking not found</div>
        )}
      </div>
    </div>
  );
};

export default BookingDetails;
