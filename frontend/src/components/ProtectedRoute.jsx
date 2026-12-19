import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, requiredRole }) => {
  const { authenticated, hasRole, login } = useAuth();

  if (!authenticated) {
    return (
      <div className="card" style={{ maxWidth: 500, margin: '4rem auto', textAlign: 'center' }}>
        <h2>Authentication Required</h2>
        <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>
          Please sign in to access this page.
        </p>
        <button className="btn btn-primary" onClick={() => login()}>
          Sign In
        </button>
      </div>
    );
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="card" style={{ maxWidth: 500, margin: '4rem auto', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--danger)' }}>Access Denied</h2>
        <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>
          You do not have the required role ({requiredRole}) to access this page.
        </p>
        <Navigate to="/" replace />
      </div>
    );
  }

  return children;
};
