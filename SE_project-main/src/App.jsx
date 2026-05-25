import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Auditoriums from './pages/Auditoriums';
import AuditoriumDetails from './pages/AuditoriumDetails';

import BookingForm from './pages/BookingForm';
import BookingDetails from './pages/BookingDetails';
import AdminPending from './pages/AdminPending';
import AdminAudit from './pages/AdminAudit';
import AdminReports from './pages/AdminReports';

import BottomNav from './components/layout/BottomNav';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<Login />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/auditoriums"
            element={
              <ProtectedRoute>
                <Auditoriums />
              </ProtectedRoute>
            }
          />
          <Route
            path="/auditoriums/:id"
            element={
              <ProtectedRoute>
                <AuditoriumDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/new/:hallId"
            element={
              <ProtectedRoute>
                <BookingForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:id"
            element={
              <ProtectedRoute>
                <BookingDetails />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/pending"
            element={
              <ProtectedRoute requiredRoles={['dept_admin', 'super_admin', 'dean']}>
                <AdminPending />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute requiredRoles={['dept_admin', 'super_admin', 'dean']}>
                <AdminAudit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute requiredRoles={['super_admin', 'infocell']}>
                <AdminReports />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <BottomNav />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
