import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import auditoriumService from '../api/auditoriumService';
import './AuditoriumDetails.css';

const AuditoriumDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [hall, setHall] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const isAdmin = ['dept_admin', 'super_admin', 'dean', 'infocell'].includes(user?.role);

  useEffect(() => {
    fetchHallDetails();
    fetchEvents();
  }, [id, currentMonth]);

  const fetchHallDetails = async () => {
    try {
      const data = await auditoriumService.getAuditoriumById(id);
      setHall(data);
    } catch (error) {
      console.error('Failed to fetch hall details:', error);
    }
  };

  const fetchEvents = async () => {
    try {
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

      const data = await auditoriumService.getAuditoriumEvents(
        id,
        startDate.toISOString(),
        endDate.toISOString()
      );
      setEvents(data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    return events.filter(event => {
      const eventDate = new Date(event.start_time);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  // Non-blocking render
  const hallName = hall?.name || (loading ? 'Loading...' : 'Hall Not Found');

  return (
    <div>
      <Navbar />
      <div className="auditorium-details-page">
        <div className="details-header">
          <div>
            <h1>{hallName}</h1>
            {hall?.department && <p className="hall-dept">{hall.department}</p>}
          </div>
          {hall && (
            <Link to={`/bookings/new/${hall.id}`}>
              <Button>Book This Hall</Button>
            </Link>
          )}
        </div>

        {loading && !hall ? (
          <div className="spinner"></div>
        ) : !hall ? (
          <div className="error-message">Hall not found</div>
        ) : (
          <div className="details-content">
            <div className="hall-info-card card">
              <h2>Hall Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <strong>Capacity:</strong> {hall.capacity} people
                </div>
                {hall.location && (
                  <div className="info-item">
                    <strong>Location:</strong> {hall.location}
                  </div>
                )}
                <div className="info-item">
                  <strong>Type:</strong> {hall.type === 'auditorium' ? 'Auditorium' : 'Seminar Hall'}
                </div>
              </div>

              {hall.equipment && hall.equipment.length > 0 && (
                <div>
                  <h3>Available Equipment</h3>
                  <div className="equipment-list">
                    {hall.equipment.map((item, index) => (
                      <span key={index} className="equipment-tag">{item}</span>
                    ))}
                  </div>
                </div>
              )}

              {(hall.type === 'auditorium' || hall.name.includes('Auditorium')) && (
                <div className="restriction-notice">
                  <h3>⚠️ Auditorium Booking Restriction (IMPORTANT)</h3>
                  <p>
                    The KLE Tech Auditorium will <strong>NOT</strong> be provided for cultural programs.
                    It is strictly reserved for academic, academic-related, or technical events only.
                    Any booking request submitted for cultural or non-academic programs will be automatically rejected.
                  </p>
                </div>
              )}
            </div>

            {isAdmin && (
              <div className="details-right-column">
                <div className="calendar-card card">
                  <div className="calendar-header">
                    <h2>Booking Calendar</h2>
                    <div className="calendar-nav">
                      <button onClick={prevMonth}>‹</button>
                      <span>
                        {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </span>
                      <button onClick={nextMonth}>›</button>
                    </div>
                  </div>

                  <div className="calendar-grid">
                    <div className="calendar-day-header">Sun</div>
                    <div className="calendar-day-header">Mon</div>
                    <div className="calendar-day-header">Tue</div>
                    <div className="calendar-day-header">Wed</div>
                    <div className="calendar-day-header">Thu</div>
                    <div className="calendar-day-header">Fri</div>
                    <div className="calendar-day-header">Sat</div>

                    {getDaysInMonth().map((date, index) => {
                      const dayEvents = date ? getEventsForDate(date) : [];
                      const hasEvents = dayEvents.length > 0;

                      const isToday = date && new Date().toDateString() === date.toDateString();

                      return (
                        <div
                          key={index}
                          className={`calendar-day ${!date ? 'empty' : ''} ${hasEvents ? 'has-events' : ''} ${isToday ? 'calendar-day-today' : ''}`}
                          onClick={() => hasEvents && setSelectedEvent(dayEvents[0])}
                        >
                          {date && (
                            <>
                              <span className="day-number">{date.getDate()}</span>
                              {hasEvents && (
                                <div className="event-indicators">
                                  {dayEvents.slice(0, 2).map((event, i) => (
                                    <div key={i} className={`calendar-event-dot status-${event.status}`}></div>
                                  ))}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="calendar-legend">
                    <span><span className="legend-dot status-approved"></span> Approved</span>
                    <span><span className="legend-dot status-pending"></span> Pending</span>
                  </div>
                </div>

                <div className="bookings-list-section card">
                  <div className="section-header">
                    <h2>Bookings in {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
                  </div>

                  {events.length === 0 ? (
                    <div className="empty-state">
                      <p>No bookings found for this month.</p>
                    </div>
                  ) : (
                    <div className="bookings-list">
                      {events
                        .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
                        .map(booking => (
                          <div
                            key={booking.id}
                            className="booking-item"
                            onClick={() => setSelectedEvent(booking)}
                          >
                            <div className="booking-info">
                              <h3>{booking.event_name}</h3>
                              <p><strong>Organizer:</strong> {booking.organizer_name}</p>
                              <p><strong>Time:</strong> {new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                              <span className="booking-date">
                                {new Date(booking.start_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <span className={`status-badge status-${booking.status}`}>
                              {booking.status.replace('_', ' ')}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title="Event Details"
      >
        {selectedEvent && (
          <div className="event-details-styled">
            <div className="event-header">
              <div>
                <h2>{selectedEvent.event_name}</h2>
                <span className="hall-dept" style={{ fontSize: '0.9rem' }}>{selectedEvent.organizer_name}</span>
              </div>
              <span className={`status-badge status-${selectedEvent.status}`}>
                {selectedEvent.status.replace('_', ' ')}
              </span>
            </div>

            <div className="event-info-grid">
              <div className="info-group">
                <span className="info-label">Start Time</span>
                <span className="info-value">
                  {new Date(selectedEvent.start_time).toLocaleDateString()} <br />
                  {new Date(selectedEvent.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="info-group">
                <span className="info-label">End Time</span>
                <span className="info-value">
                  {new Date(selectedEvent.end_time).toLocaleDateString()} <br />
                  {new Date(selectedEvent.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {selectedEvent.booking_reason && (
                <div className="info-group full-width">
                  <span className="info-label">Reason</span>
                  <span className="info-value">{selectedEvent.booking_reason}</span>
                </div>
              )}

              {selectedEvent.equipment_needed && (
                <div className="info-group full-width">
                  <span className="info-label">Equipment Requested</span>
                  <span className="info-value">{selectedEvent.equipment_needed}</span>
                </div>
              )}
            </div>

            <div className="booking-actions">
              <Link to={`/bookings/${selectedEvent.id}`} style={{ width: '100%' }}>
                <Button fullWidth>View Full Booking Details</Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AuditoriumDetails;
