import React from 'react';
import { Navigate } from 'react-router-dom';

export default function RequireRole({ roles = ['admin'], children }) {
  const u = JSON.parse(localStorage.getItem('user') || 'null');
  const role = u?.role;
  if (!role) return <Navigate to="/login" replace />;
  if (!roles.includes(role)) return <Navigate to="/opd-billing" replace />;
  return children;
}
