import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Guests } from './pages/Guests';
import { Reservations } from './pages/Reservations';
import { AIConcierge } from './pages/AIConcierge';
import { StaffSchedule } from './pages/StaffSchedule';
import { Maintenance } from './pages/Maintenance';
import { Events } from './pages/Events';
import { Revenue } from './pages/Revenue';
import { Billing } from './pages/Billing';
import { DeveloperSettings } from './pages/DeveloperSettings';
import { GuestPortal } from './pages/GuestPortal';

const App: React.FC = () => {
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Guest Portal (Public with Reservation ID) */}
        <Route path="/portal/:reservationId" element={<GuestPortal />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/guests"
          element={isAuthenticated ? <Guests /> : <Navigate to="/login" />}
        />
        <Route
          path="/reservations"
          element={isAuthenticated ? <Reservations /> : <Navigate to="/login" />}
        />
        <Route
          path="/staff"
          element={isAuthenticated ? <StaffSchedule /> : <Navigate to="/login" />}
        />
        <Route
          path="/ai"
          element={isAuthenticated ? <AIConcierge /> : <Navigate to="/login" />}
        />
        <Route
          path="/maintenance"
          element={isAuthenticated ? <Maintenance /> : <Navigate to="/login" />}
        />
        <Route
          path="/events"
          element={isAuthenticated ? <Events /> : <Navigate to="/login" />}
        />
        <Route
          path="/revenue"
          element={isAuthenticated ? <Revenue /> : <Navigate to="/login" />}
        />
        <Route
          path="/billing"
          element={isAuthenticated ? <Billing /> : <Navigate to="/login" />}
        />
        <Route
          path="/developer"
          element={isAuthenticated ? <DeveloperSettings /> : <Navigate to="/login" />}
        />

        {/* Default Redirects */}
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />}
        />
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />}
        />
      </Routes>
    </Router>
  );
};

export default App;
