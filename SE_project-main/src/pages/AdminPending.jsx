import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import BookingDetailsModal from '../components/booking/BookingDetailsModal';
import bookingService from '../api/bookingService';
import auditoriumService from '../api/auditoriumService';
import './Dashboard.css'; // Reuse dashboard styles for consistency

const AdminPending = () => {
    const { user } = useAuth();
    const [pendingBookings, setPendingBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [adminComment, setAdminComment] = useState('');

    // Details Modal State
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [detailsBooking, setDetailsBooking] = useState(null);

    // Super Admin Hall Change State
    const [halls, setHalls] = useState([]);
    const [selectedHallId, setSelectedHallId] = useState('');
    const [isChangingHall, setIsChangingHall] = useState(false);

    // Availability Check State
    const [allBookings, setAllBookings] = useState([]);
    const [availabilityStatus, setAvailabilityStatus] = useState(null); // { status: 'available' | 'conflict', conflictEvent: object }

    useEffect(() => {
        fetchPendingBookings();
        if (user?.role === 'super_admin') {
            fetchHalls();
            fetchAllBookings();
        }
    }, [user]);

    // Check availability whenever selected hall or booking changes
    useEffect(() => {
        if (isApproveModalOpen && isChangingHall && selectedBooking && selectedHallId) {
            checkAvailability(selectedHallId, selectedBooking.start_time, selectedBooking.end_time);
        } else {
            setAvailabilityStatus(null);
        }
    }, [selectedHallId, isChangingHall, isApproveModalOpen, selectedBooking]);

    const fetchPendingBookings = async () => {
        try {
            const data = await bookingService.getPendingBookings(user?.role);
            setPendingBookings(data);
        } catch (error) {
            console.error('Failed to fetch pending bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHalls = async () => {
        try {
            const data = await auditoriumService.getAllAuditoriums();
            setHalls(data);
        } catch (error) {
            console.error('Failed to fetch halls:', error);
        }
    };

    const fetchAllBookings = async () => {
        try {
            const data = await bookingService.getAllBookings();
            setAllBookings(data);
        } catch (error) {
            console.error('Failed to fetch all bookings:', error);
        }
    };

    const checkAvailability = (hallId, startTime, endTime) => {
        const start = new Date(startTime);
        const end = new Date(endTime);
        const hallIdInt = parseInt(hallId);

        const conflict = allBookings.find(booking => {
            // Skip rejected bookings and the current booking itself (if it was already in the list)
            if (booking.status === 'rejected' || booking.id === selectedBooking.id) return false;

            // Check if hall matches
            if (booking.hall_id !== hallIdInt) return false;

            const bookingStart = new Date(booking.start_time);
            const bookingEnd = new Date(booking.end_time);

            // Check for time overlap
            return (start < bookingEnd && end > bookingStart);
        });

        if (conflict) {
            setAvailabilityStatus({ status: 'conflict', conflictEvent: conflict });
        } else {
            setAvailabilityStatus({ status: 'available' });
        }
    };

    const handleViewDetails = (booking) => {
        setDetailsBooking(booking);
        setIsDetailsModalOpen(true);
    };

    const handleApproveClick = (e, booking) => {
        e.stopPropagation();
        setSelectedBooking(booking);
        setAdminComment('');
        setSelectedHallId(booking.hall_id); // Default to current hall
        setIsChangingHall(false);
        setIsApproveModalOpen(true);
    };

    const handleRejectClick = (e, booking) => {
        e.stopPropagation();
        setSelectedBooking(booking);
        setAdminComment('');
        setIsRejectModalOpen(true);
    };

    const handleApproveConfirm = async () => {
        // Prevent approval if there is a conflict
        if (isChangingHall && availabilityStatus?.status === 'conflict') {
            alert("Cannot approve: The selected hall is occupied.");
            return;
        }

        try {
            const newHallId = isChangingHall ? selectedHallId : null;
            await bookingService.approveBooking(selectedBooking.id, adminComment, newHallId);
            setIsApproveModalOpen(false);
            fetchPendingBookings();
            // Refresh all bookings to keep availability check up to date
            if (user?.role === 'super_admin') fetchAllBookings();
        } catch (error) {
            console.error('Failed to approve booking:', error);
        }
    };

    const handleRejectConfirm = async () => {
        try {
            await bookingService.rejectBooking(selectedBooking.id, adminComment);
            setIsRejectModalOpen(false);
            fetchPendingBookings();
        } catch (error) {
            console.error('Failed to reject booking:', error);
        }
    };

    return (
        <div>
            <Navbar />
            <div className="dashboard-page">
                <div className="dashboard-header">
                    <h1>Pending Approvals</h1>
                    <p>Review and manage booking requests</p>
                </div>

                <div className="dashboard-content">
                    {loading ? (
                        <div className="spinner"></div>
                    ) : pendingBookings.length === 0 ? (
                        <div className="empty-state">
                            <p>No pending approvals at the moment.</p>
                        </div>
                    ) : (
                        <div className="bookings-list">
                            {pendingBookings.map((booking) => (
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
                                        <p><strong>Reason:</strong> {booking.booking_reason}</p>
                                    </div>
                                    <div className="booking-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <Button variant="success" onClick={(e) => handleApproveClick(e, booking)}>
                                            Approve
                                        </Button>
                                        <Button variant="danger" onClick={(e) => handleRejectClick(e, booking)}>
                                            Reject
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Booking Details Modal */}
                <BookingDetailsModal
                    isOpen={isDetailsModalOpen}
                    onClose={() => setIsDetailsModalOpen(false)}
                    booking={detailsBooking}
                />

                {/* Approve Modal */}
                <Modal
                    isOpen={isApproveModalOpen}
                    onClose={() => setIsApproveModalOpen(false)}
                    title="Approve Booking"
                >
                    <div className="modal-content-styled">
                        <p className="modal-description">Are you sure you want to approve <strong>{selectedBooking?.event_name}</strong>?</p>

                        {user?.role === 'super_admin' && (
                            <div className="modal-checkbox-group">
                                <label className="modal-checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={isChangingHall}
                                        onChange={(e) => setIsChangingHall(e.target.checked)}
                                    />
                                    Change Allocated Hall
                                </label>

                                {isChangingHall && (
                                    <>
                                        <select
                                            value={selectedHallId}
                                            onChange={(e) => setSelectedHallId(e.target.value)}
                                            className="modal-select"
                                        >
                                            {halls.map(hall => (
                                                <option key={hall.id} value={hall.id}>
                                                    {hall.name} (Capacity: {hall.capacity})
                                                </option>
                                            ))}
                                        </select>

                                        {/* Availability Status Display */}
                                        {availabilityStatus && (
                                            <div style={{
                                                marginTop: '10px',
                                                padding: '10px',
                                                borderRadius: '6px',
                                                backgroundColor: availabilityStatus.status === 'available' ? '#d4edda' : '#f8d7da',
                                                color: availabilityStatus.status === 'available' ? '#155724' : '#721c24',
                                                border: `1px solid ${availabilityStatus.status === 'available' ? '#c3e6cb' : '#f5c6cb'}`,
                                                fontSize: '14px'
                                            }}>
                                                {availabilityStatus.status === 'available' ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span>✅</span> <strong>Available</strong>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                            <span>⚠️</span> <strong>Occupied</strong>
                                                        </div>
                                                        <div style={{ fontSize: '13px' }}>
                                                            Event: <strong>{availabilityStatus.conflictEvent.event_name}</strong><br />
                                                            Time: {new Date(availabilityStatus.conflictEvent.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(availabilityStatus.conflictEvent.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        <textarea
                            placeholder="Add a comment (optional)"
                            value={adminComment}
                            onChange={(e) => setAdminComment(e.target.value)}
                            className="modal-textarea"
                            rows="3"
                        />
                        <div className="modal-actions-styled">
                            <Button variant="secondary" onClick={() => setIsApproveModalOpen(false)}>Cancel</Button>
                            <Button
                                variant="success"
                                onClick={handleApproveConfirm}
                                disabled={isChangingHall && availabilityStatus?.status === 'conflict'}
                            >
                                Confirm Approval
                            </Button>
                        </div>
                    </div>
                </Modal>

                {/* Reject Modal */}
                <Modal
                    isOpen={isRejectModalOpen}
                    onClose={() => setIsRejectModalOpen(false)}
                    title="Reject Booking"
                >
                    <div className="modal-content-styled">
                        <p className="modal-description">Are you sure you want to reject <strong>{selectedBooking?.event_name}</strong>?</p>
                        <p className="text-danger" style={{ fontSize: '0.9em', marginTop: '5px' }}>This action cannot be undone.</p>
                        <textarea
                            placeholder="Reason for rejection (required)"
                            value={adminComment}
                            onChange={(e) => setAdminComment(e.target.value)}
                            className="modal-textarea"
                            rows="3"
                            required
                        />
                        <div className="modal-actions-styled">
                            <Button variant="secondary" onClick={() => setIsRejectModalOpen(false)}>Cancel</Button>
                            <Button
                                variant="danger"
                                onClick={handleRejectConfirm}
                                disabled={!adminComment.trim()}
                            >
                                Confirm Rejection
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </div>
    );
};

export default AdminPending;
