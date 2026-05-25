import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../UI/Button';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  const isAdmin = user?.role === 'dept_admin' || user?.role === 'super_admin' || user?.role === 'dean';
  const isSuperAdmin = user?.role === 'super_admin' || user?.role === 'infocell';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <Link to="/dashboard" className="navbar-brand">
            <img
              src="/assets/klelogo.png"
              alt="KLE Tech Logo"
              className="navbar-logo"
            />
            <span className="navbar-title">KLE Tech Auditorium Booking</span>
          </Link>
        </div>

        <div className="navbar-center">
          <Link
            to="/dashboard"
            className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            to="/auditoriums"
            className={`nav-link ${isActive('/auditoriums') ? 'active' : ''}`}
          >
            Halls
          </Link>
          {isAdmin && (
            <Link
              to="/admin/pending"
              className={`nav-link ${isActive('/admin/pending') ? 'active' : ''}`}
            >
              Approvals
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin/audit"
              className={`nav-link ${isActive('/admin/audit') ? 'active' : ''}`}
            >
              Audit Logs
            </Link>
          )}
          {isSuperAdmin && (
            <>
              <Link
                to="/admin/reports"
                className={`nav-link ${isActive('/admin/reports') ? 'active' : ''}`}
              >
                Reports
              </Link>
            </>
          )}
        </div>

        <div className="navbar-right">
          <span className="user-info">
            {user?.name} ({user?.role})
          </span>
          <Button variant="danger" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
