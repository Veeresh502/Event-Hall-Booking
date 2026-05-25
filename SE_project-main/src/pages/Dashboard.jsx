import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import AddHallModal from '../components/auditoriums/AddHallModal';
import bookingService from '../api/bookingService';
import auditoriumService from '../api/auditoriumService';
import BookingDetailsModal from '../components/booking/BookingDetailsModal';
import Skeleton from '../components/UI/Skeleton';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    // ... existing state ...
    const [bookings, setBookings] = useState([]);
    const [pendingBookings, setPendingBookings] = useState([]);
    const [calendarBookings, setCalendarBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
    });
    const [calendarMonth, setCalendarMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedDateBookings, setSelectedDateBookings] = useState([]);
    const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
    const [isAddHallModalOpen, setIsAddHallModalOpen] = useState(false);

    // New state for details modal
    const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

    const isAdmin = ['dept_admin', 'super_admin', 'dean', 'infocell'].includes(user?.role);
    const isRestricted = ['student', 'faculty'].includes(user?.role);

    useEffect(() => {
        // Fetch data in parallel to reduce load time
        const loadDashboardData = async () => {
            try {
                const promises = [fetchMyBookings()];
                if (!isRestricted) {
                    promises.push(fetchAllBookings());
                }
                await Promise.all(promises);
            } catch (error) {
                console.error('Error loading dashboard data:', error);
            }
        };

        loadDashboardData();
    }, []);

    // ... existing useEffects ...

    // Recalculate stats when calendar month changes or bookings update
    useEffect(() => {
        calculateStats();
    }, [calendarMonth, calendarBookings, user]);

    useEffect(() => {
        if (isAdmin) {
            fetchPendingBookings();
        }
    }, [isAdmin]);

    const mergeBookings = (base = [], extra = []) => {
        const map = new Map();
        [...base, ...extra].forEach((b) => {
            map.set(b.id, b);
        });
        return Array.from(map.values());
    };

    const fetchMyBookings = async () => {
        try {
            const data = await bookingService.getMyBookings(user?.id);
            setBookings(data);
            setCalendarBookings((prev) => mergeBookings(data, prev));
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = () => {
        if (!user) return;

        const currentMonth = calendarMonth.getMonth();
        const currentYear = calendarMonth.getFullYear();

        // Filter bookings for the current displayed month
        const monthBookings = calendarBookings.filter(b => {
            const d = new Date(b.start_time);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });

        let statsBookings = [];

        if (['super_admin', 'dean', 'infocell', 'dept_admin'].includes(user.role)) {
            // For now, show all bookings to all admins. 
            // In a real app, dept_admin would be filtered by user.department, 
            // but mock data lacks hall_department fields.
            statsBookings = monthBookings;
        } else {
            // Convert both to strings for comparison to handle type mismatches (mock data has numbers, auth has strings)
            statsBookings = monthBookings.filter(b => String(b.user_id) === String(user.id));
        }

        setStats({
            total: statsBookings.length,
            pending: statsBookings.filter(b => b.status.startsWith('pending')).length,
            approved: statsBookings.filter(b => b.status === 'approved').length,
            rejected: statsBookings.filter(b => b.status === 'rejected').length
        });
    };

    const fetchAllBookings = async () => {
        try {
            const all = await bookingService.getAllBookings();
            setCalendarBookings((prev) => mergeBookings(prev, all));
        } catch (error) {
            console.error('Failed to fetch all bookings:', error);
        }
    };

    const fetchPendingBookings = async () => {
        try {
            const pending = await bookingService.getPendingBookings(user.role);
            setPendingBookings(pending);
        } catch (error) {
            console.error('Failed to fetch pending bookings:', error);
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    // ... existing calendar helpers ...
    const getDateKey = (date) => {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    const todayKey = getDateKey(new Date());

    const bookingsByDate = calendarBookings.reduce((acc, booking) => {
        const key = getDateKey(booking.start_time);
        if (!acc[key]) acc[key] = [];
        acc[key].push(booking);
        return acc;
    }, {});

    const handleDayClick = (dateKey) => {
        if (!dateKey || !bookingsByDate[dateKey]) return;
        setSelectedDate(dateKey);
        setSelectedDateBookings(bookingsByDate[dateKey]);
        setIsCalendarModalOpen(true);
    };

    const handleBookingClick = (booking) => {
        setSelectedBookingDetails(booking);
        setIsDetailsModalOpen(true);
    };

    const changeMonth = (delta) => {
        setCalendarMonth((prev) => {
            const next = new Date(prev);
            next.setMonth(prev.getMonth() + delta);
            return next;
        });
    };

    const renderCalendarCells = () => {
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);

        const startDay = firstDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
        const daysInMonth = lastDayOfMonth.getDate();

        const cells = [];

        // Day names
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach((name) => {
            cells.push(
                <div key={name} className="calendar-day-name">
                    {name}
                </div>
            );
        });

        // Empty cells before start of month
        for (let i = 0; i < startDay; i++) {
            cells.push(<div key={`empty-${i}`} className="calendar-cell calendar-cell-empty" />);
        }

        // Days of month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayBookings = bookingsByDate[dateKey] || [];
            const hasEvents = dayBookings.length > 0;
            const isToday = dateKey === todayKey;

            const cellClasses = ['calendar-cell'];
            if (hasEvents) cellClasses.push('calendar-cell-has-events');
            if (isToday) cellClasses.push('calendar-cell-today');

            cells.push(
                <div
                    key={dateKey}
                    className={cellClasses.join(' ')}
                    onClick={() => handleDayClick(hasEvents ? dateKey : null)}
                >
                    <div className="calendar-date-number">{day}</div>
                    <div className="calendar-events-dots">
                        {dayBookings.slice(0, 3).map((b, idx) => (
                            <div
                                key={idx}
                                className={`calendar-event-dot status-${b.status.startsWith('pending') ? 'pending' : b.status}`}
                                title={`${b.event_name} (${b.status})`}
                            />
                        ))}
                        {dayBookings.length > 3 && <div className="calendar-event-more">+</div>}
                    </div>
                </div>
            );
        }

        return cells;
    };

    const handleAddHall = async (hallData) => {
        try {
            await auditoriumService.createAuditorium(hallData);
            setIsAddHallModalOpen(false);
        } catch (error) {
            console.error('Failed to add hall:', error);
            throw error;
        }
    };

    const visibleBookings = isAdmin ? pendingBookings : bookings;

    return (
        <div>
            <Navbar />
            <div className="dashboard-page">
                <div className="dashboard-header">
                    <div>
                        <h1>{getGreeting()}, {user?.name}!</h1>
                        <p className="dashboard-subtitle">Manage your bookings and reservations</p>
                    </div>
                    <Link to="/auditoriums">
                        <Button>Book a Hall</Button>
                    </Link>
                </div>

                <div className="dashboard-layout">
                    {/* Left column: Quick actions */}
                    <div className="dashboard-left">
                        <div className="quick-actions">
                            <h2>Quick Actions</h2>
                            <div className="actions-grid">
                                <Link to="/auditoriums" className="action-card">
                                    <span className="action-icon">🏛️</span>
                                    <h3>Browse Halls</h3>
                                    <p>View available auditoriums and seminar halls</p>
                                </Link>
                                <Link to="/auditoriums" className="action-card">
                                    <span className="action-icon">➕</span>
                                    <h3>New Booking</h3>
                                    <p>Create a new hall reservation</p>
                                </Link>
                                {isAdmin && (
                                    <Link to="/admin/pending" className="action-card">
                                        <span className="action-icon">📋</span>
                                        <h3>Pending Approvals</h3>
                                        <p>Review and approve booking requests</p>
                                    </Link>
                                )}
                                {user?.role === 'super_admin' && (
                                    <div className="action-card" onClick={() => setIsAddHallModalOpen(true)} style={{ cursor: 'pointer' }}>
                                        <span className="action-icon">🏢</span>
                                        <h3>Add Hall</h3>
                                        <p>Add a new auditorium or seminar hall</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right column: stats + calendar + bookings */}
                    <div className="dashboard-right">
                        <div className="dashboard-right-top">
                            {/* Stats Cards */}
                            <div className="stats-grid">
                                {loading ? (
                                    <>
                                        <Skeleton height="120px" borderRadius="12px" />
                                        <Skeleton height="120px" borderRadius="12px" />
                                        <Skeleton height="120px" borderRadius="12px" />
                                        <Skeleton height="120px" borderRadius="12px" />
                                    </>
                                ) : (
                                    <>
                                        <div className="stat-card">
                                            <div className="stat-icon">📊</div>
                                            <div className="stat-content">
                                                <h3>{stats.total}</h3>
                                                <p>Total Bookings</p>
                                            </div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-icon">⏳</div>
                                            <div className="stat-content">
                                                <h3>{stats.pending}</h3>
                                                <p>Pending</p>
                                                <div style={{ width: '100%', height: '4px', background: '#eee', marginTop: '8px', borderRadius: '2px' }}>
                                                    <div style={{ width: `${stats.total ? (stats.pending / stats.total) * 100 : 0}%`, height: '100%', background: 'var(--warning-yellow)', borderRadius: '2px' }}></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-icon">✓</div>
                                            <div className="stat-content">
                                                <h3>{stats.approved}</h3>
                                                <p>Approved</p>
                                                <div style={{ width: '100%', height: '4px', background: '#eee', marginTop: '8px', borderRadius: '2px' }}>
                                                    <div style={{ width: `${stats.total ? (stats.approved / stats.total) * 100 : 0}%`, height: '100%', background: 'var(--success-green)', borderRadius: '2px' }}></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="stat-card">
                                            <div className="stat-icon">✗</div>
                                            <div className="stat-content">
                                                <h3>{stats.rejected}</h3>
                                                <p>Rejected</p>
                                                <div style={{ width: '100%', height: '4px', background: '#eee', marginTop: '8px', borderRadius: '2px' }}>
                                                    <div style={{ width: `${stats.total ? (stats.rejected / stats.total) * 100 : 0}%`, height: '100%', background: 'var(--error-red)', borderRadius: '2px' }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>



                            {/* Calendar - Only visible to non-restricted users */}
                            {!isRestricted && (
                                <div className="dashboard-calendar">
                                    <div className="dashboard-calendar-header">
                                        <Button variant="secondary" onClick={() => changeMonth(-1)}>&lt;</Button>
                                        <div className="dashboard-calendar-title">
                                            {calendarMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                        </div>
                                        <Button variant="secondary" onClick={() => changeMonth(1)}>&gt;</Button>
                                    </div>
                                    <div className="dashboard-calendar-grid">
                                        {renderCalendarCells()}
                                    </div>
                                    <div className="calendar-legend">
                                        <div className="legend-item">
                                            <span className="legend-dot status-approved"></span> Approved
                                        </div>
                                        <div className="legend-item">
                                            <span className="legend-dot status-pending"></span> Pending
                                        </div>
                                        <div className="legend-item">
                                            <span className="legend-dot status-rejected"></span> Rejected
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="dashboard-right-bottom">
                            <div className="dashboard-bookings-section">
                                <div className="dashboard-bookings-section-header">
                                    <div>
                                        <h2>{isAdmin ? 'Pending & Upcoming Bookings' : 'My Bookings'}</h2>
                                        <p className="dashboard-bookings-section-subtitle">
                                            {isAdmin
                                                ? 'As an admin, you can review and manage booking requests here.'
                                                : 'View your recent and upcoming hall reservations.'}
                                        </p>
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="spinner"></div>
                                ) : !visibleBookings || visibleBookings.length === 0 ? (
                                    <div className="empty-state">
                                        <p>
                                            {isAdmin
                                                ? 'No pending bookings right now.'
                                                : 'No bookings yet. Start by booking a hall!'}
                                        </p>
                                        {!isAdmin && (
                                            <Link to="/auditoriums">
                                                <Button>Browse Halls</Button>
                                            </Link>
                                        )}
                                    </div>
                                ) : (
                                    <div className="bookings-list">
                                        {visibleBookings.slice(0, 5).map((booking) => {
                                            const getStatusLabel = (status) => {
                                                if (status.startsWith('pending')) return 'Pending';
                                                switch (status) {
                                                    case 'approved': return 'Approved';
                                                    case 'rejected': return 'Rejected';
                                                    default: return status;
                                                }
                                            };

                                            const statusClass = booking.status.startsWith('pending') ? 'pending' : booking.status;

                                            return (
                                                <div
                                                    key={booking.id}
                                                    className="booking-item"
                                                    onClick={() => handleBookingClick(booking)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <div className="booking-info">
                                                        <h3>{booking.event_name}</h3>
                                                        <p>{booking.hall_name}</p>
                                                        <p className="booking-date">
                                                            {new Date(booking.start_time).toLocaleDateString()} •
                                                            {new Date(booking.start_time).toLocaleTimeString([], {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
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
                        </div>
                    </div>
                </div>

                {/* Calendar modal showing bookings on selected day */}
                <Modal
                    isOpen={isCalendarModalOpen}
                    onClose={() => setIsCalendarModalOpen(false)}
                    title={selectedDate ? `Bookings on ${new Date(selectedDate).toLocaleDateString()}` : 'Bookings'}
                    size="medium"
                >
                    {selectedDateBookings.length === 0 ? (
                        <p>No bookings on this day.</p>
                    ) : (
                        <div className="bookings-list">
                            {selectedDateBookings.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="booking-item"
                                    onClick={() => {
                                        setIsCalendarModalOpen(false);
                                        handleBookingClick(booking);
                                    }}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div className="booking-info">
                                        <h3>{booking.event_name}</h3>
                                        <p>{booking.hall_name}</p>
                                        <p className="booking-date">
                                            {new Date(booking.start_time).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                            {' - '}
                                            {new Date(booking.end_time).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                    <span className={`status-badge status-${booking.status.startsWith('pending') ? 'pending' : booking.status}`}>
                                        {booking.status.startsWith('pending') ? 'Pending' : booking.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </Modal>

                <BookingDetailsModal
                    isOpen={isDetailsModalOpen}
                    onClose={() => setIsDetailsModalOpen(false)}
                    booking={selectedBookingDetails}
                />

                <AddHallModal
                    isOpen={isAddHallModalOpen}
                    onClose={() => setIsAddHallModalOpen(false)}
                    onAdd={handleAddHall}
                />
            </div>
        </div >
    );
};

export default Dashboard;
