import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { homePathFor, landingPath } from '../../utils/routes.js';

// Layout route: requires a valid session, and optionally a specific role.
export function ProtectedRoute({ role }) {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (role && session.user.role !== role) {
    return <Navigate to={homePathFor(session.user.role)} replace />;
  }
  return <Outlet />;
}

// Login/Register are for logged-out visitors; anyone already in goes to their dashboard.
export function PublicOnlyRoute() {
  const { session } = useAuth();
  const location = useLocation();
  if (session) {
    return <Navigate to={landingPath(session.user.role, location.state?.from)} replace />;
  }
  return <Outlet />;
}
