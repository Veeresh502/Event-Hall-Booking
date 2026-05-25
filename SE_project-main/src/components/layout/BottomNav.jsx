import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './BottomNav.css';
import { useAuth } from '../../context/AuthContext';

const BottomNav = () => {
    const location = useLocation();
    const { user } = useAuth();

    if (!user) return null; // Don't show if not logged in

    const isActive = (path) => location.pathname === path;

    return (
        <div className="bottom-nav">
            <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
                <span className="nav-icon">🏠</span>
                <span className="nav-label">Home</span>
            </Link>

            <Link to="/auditoriums" className={`nav-item ${isActive('/auditoriums') ? 'active' : ''}`}>
                <span className="nav-icon">🏛️</span>
                <span className="nav-label">Halls</span>
            </Link>

            {(user.role === 'dept_admin' || user.role === 'super_admin') && (
                <Link to="/admin/pending" className={`nav-item ${isActive('/admin/pending') ? 'active' : ''}`}>
                    <span className="nav-icon">📋</span>
                    <span className="nav-label">Approvals</span>
                </Link>
            )}

            {/* Placeholder for Profile or Settings */}
            <div className="nav-item" onClick={() => alert('Profile coming soon!')}>
                <span className="nav-icon">👤</span>
                <span className="nav-label">Profile</span>
            </div>
        </div>
    );
};

export default BottomNav;
