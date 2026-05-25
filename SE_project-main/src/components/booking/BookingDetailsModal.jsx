import React, { useState } from 'react';
import Modal from '../UI/Modal';
import './BookingDetailsModal.css';
import { useAuth } from '../../context/AuthContext';
import bookingService from '../../api/bookingService';

const BookingDetailsModal = ({ isOpen, onClose, booking }) => {
    const { user } = useAuth();
    const [showConfirm, setShowConfirm] = useState(false);

    if (!booking) return null;

    const getStatusDisplay = (status) => {
        switch (status) {
            case 'pending_hod':
            case 'pending_dean':
            case 'pending_super_admin':
                return { text: 'Pending', class: 'status-pending' };
            case 'approved':
                return { text: 'Approved', class: 'status-approved' };
            case 'rejected':
                return { text: 'Rejected', class: 'status-rejected' };
            default:
                return { text: status, class: 'status-default' };
        }
    };

    const statusInfo = getStatusDisplay(booking.status);

    const handleDeleteClick = () => {
        setShowConfirm(true);
    };

    const handleConfirmDelete = async () => {
        try {
            await bookingService.deleteBooking(booking.id);
            // Close both modals and refresh page
            setShowConfirm(false);
            onClose();
            window.location.reload();
        } catch (error) {
            console.error('Failed to delete booking:', error);
            alert('Failed to delete booking');
        }
    };

    const handleCancelDelete = () => {
        setShowConfirm(false);
    };

    // If confirmation is showing, we render that modal on top or instead
    // To play nice with z-index, we can render it alongside the main modal.
    // However, since this component returns null when !booking, we need to be careful.

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={onClose}
                title="Booking Details"
                size="medium"
            >
                <div className="booking-details-content">
                    <div className="detail-header">
                        <h2 className="event-name">{booking.event_name}</h2>
                        <span className={`status-badge ${statusInfo.class}`}>
                            {statusInfo.text}
                        </span>
                    </div>

                    <div className="detail-grid">
                        <div className="detail-item">
                            <label>Hall</label>
                            <p>{booking.hall_name}</p>
                        </div>

                        <div className="detail-item">
                            <label>Organizer</label>
                            <p>{booking.organizer_name || 'N/A'}</p>
                        </div>

                        <div className="detail-item">
                            <label>Start Time</label>
                            <p>
                                {new Date(booking.start_time).toLocaleDateString()} at{' '}
                                {new Date(booking.start_time).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>

                        <div className="detail-item">
                            <label>End Time</label>
                            <p>
                                {new Date(booking.end_time).toLocaleDateString()} at{' '}
                                {new Date(booking.end_time).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>

                        <div className="detail-item">
                            <label>Expected Audience</label>
                            <p>{booking.expected_audience}</p>
                        </div>

                        <div className="detail-item full-width">
                            <label>Reason</label>
                            <p>{booking.booking_reason}</p>
                        </div>

                        {booking.equipment_needed && (
                            <div className="detail-item full-width">
                                <label>Equipment Needed</label>
                                <p>{booking.equipment_needed}</p>
                            </div>
                        )}

                        {booking.admin_comment && (
                            <div className="detail-item full-width admin-comment">
                                <label>Admin Comment</label>
                                <p>{booking.admin_comment}</p>
                            </div>
                        )}
                    </div>

                    {(user?.role === 'super_admin' || String(booking.user_id) === String(user?.id)) && (
                        <div className="modal-actions" style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                onClick={handleDeleteClick}
                                className="delete-btn-premium"
                            >
                                <span>🗑️</span> Delete Booking
                            </button>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Confirmation Modal */}
            <Modal
                isOpen={showConfirm}
                onClose={handleCancelDelete}
                title="Confirm Deletion"
                size="small"
            >
                <div className="confirmation-content">
                    <p className="confirmation-message">
                        Are you sure you want to delete this booking for <strong>{booking.event_name}</strong>?
                        <br /><br />
                        <span style={{ color: '#dc3545', fontWeight: '500' }}>This action cannot be undone.</span>
                    </p>
                    <div className="confirmation-actions">
                        <button className="cancel-btn-secondary" onClick={handleCancelDelete}>
                            Cancel
                        </button>
                        <button className="confirm-btn-danger" onClick={handleConfirmDelete}>
                            Yes, Delete It
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default BookingDetailsModal;
