import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import BookingDetailsModal from '../components/booking/BookingDetailsModal';
import bookingService from '../api/bookingService';
import auditoriumService from '../api/auditoriumService';
import './Dashboard.css'; // Reuse dashboard styles

const AdminAllBookings = () => {
    const { user } = useAuth();
    const [allBookings, setAllBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
    const [selectedHallId, setSelectedHallId] = useState('all');
    const [halls, setHalls] = useState([]);

    // Details Modal
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [detailsBooking, setDetailsBooking] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        filterBookings();
    }, [allBookings, selectedMonth, selectedHallId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [bookingsData, hallsData] = await Promise.all([
                bookingService.getAllBookings(),
                auditoriumService.getAllAuditoriums()
            ]);
            setAllBookings(bookingsData);
            setHalls(hallsData);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterBookings = () => {
        let filtered = [...allBookings];

        // Filter by Month
        if (selectedMonth) {
            const [year, month] = selectedMonth.split('-');
            filtered = filtered.filter(booking => {
                const date = new Date(booking.start_time);
                return date.getFullYear() === parseInt(year) && date.getMonth() + 1 === parseInt(month);
            });
        }

        // Filter by Hall
        if (selectedHallId !== 'all') {
            filtered = filtered.filter(booking => booking.hall_id === parseInt(selectedHallId));
        }

        // Sort by date (newest first)
        filtered.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));

        setFilteredBookings(filtered);
    };

    const handleViewDetails = (booking) => {
        setDetailsBooking(booking);
        setIsDetailsModalOpen(true);
    };

    const getStatusLabel = (status) => {
        if (status.startsWith('pending')) return 'Pending';
        switch (status) {
            case 'approved': return 'Approved';
            case 'rejected': return 'Rejected';
            default: return status;
        }
    };

    return (
        <div>
            <Navbar />
            <div className="dashboard-page">
                <div className="dashboard-header">
                    <h1>All Bookings</h1>
                    <p>View all bookings month-wise</p>
                </div>

                <div className="dashboard-content">
                    {/* Filters Section */}
                    <div style={{
                        background: 'white',
                        padding: '20px',
                        borderRadius: '12px',
                        marginBottom: '24px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        display: 'flex',
                        gap: '20px',
                        flexWrap: 'wrap',
                        alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontWeight: '600', fontSize: '14px', color: '#555' }}>Select Month</label>
                            <input
                                type="month"
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #ddd',
                                    fontSize: '14px'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontWeight: '600', fontSize: '14px', color: '#555' }}>Filter by Hall</label>
                            <select
                                value={selectedHallId}
                                onChange={(e) => setSelectedHallId(e.target.value)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #ddd',
                                    fontSize: '14px',
                                    minWidth: '200px'
                                }}
                            >
                                <option value="all">All Halls</option>
                                {halls.map(hall => (
                                    <option key={hall.id} value={hall.id}>{hall.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ marginLeft: 'auto', alignSelf: 'flex-end', paddingBottom: '5px', color: '#666', fontSize: '14px' }}>
                            Showing <strong>{filteredBookings.length}</strong> bookings
                        </div>
                    </div>

                    {loading ? (
                        <div className="spinner"></div>
                    ) : filteredBookings.length === 0 ? (
                        <div className="empty-state">
                            <p>No bookings found for the selected criteria.</p>
                        </div>
                    ) : (
                        <div className="bookings-list">
                            {filteredBookings.map((booking) => {
                                const statusClass = booking.status.startsWith('pending') ? 'pending' : booking.status;
                                return (
                                    <div
                                        key={booking.id}
                                        className="booking-item"
                                        onClick={() => handleViewDetails(booking)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="booking-info">
                                            <h3>{booking.event_name}</h3>
                                            <p><strong>Organizer:</strong> {booking.organizer_name}</p>
                                            <p><strong>Hall:</strong> {booking.hall_name}</p>
                                            <p className="booking-date">
                                                {new Date(booking.start_time).toLocaleDateString()} •
                                                {new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <span className={`status-badge status-${statusClass}`}>
                                            {getStatusLabel(booking.status)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Booking Details Modal */}
                <BookingDetailsModal
                    isOpen={isDetailsModalOpen}
                    onClose={() => setIsDetailsModalOpen(false)}
                    booking={detailsBooking}
                />
            </div>
        </div>
    );
};

export default AdminAllBookings;
