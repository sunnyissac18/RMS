import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, User, LogIn, LogOut, Shield, PlusCircle, LayoutDashboard } from 'lucide-react';

export const Navbar = () => {
  const { authenticated, user, hasRole, login, logout, register } = useAuth();
  const navigate = useNavigate();

  const isRecruiter = authenticated && hasRole('recruiter');
  const isAdmin = authenticated && hasRole('admin');
  const isCandidate = authenticated && !isRecruiter && !isAdmin;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={isRecruiter ? '/recruiter' : isAdmin ? '/admin' : '/'} className="navbar-brand">
          <Briefcase />
          <span>JobFlow</span>
        </Link>

        <div className="navbar-links">
          {/* Candidates and Guests can browse jobs */}
          {!isRecruiter && !isAdmin && (
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              Find Jobs
            </NavLink>
          )}

          {/* Candidate-only applications tracking */}
          {isCandidate && (
            <NavLink
              to="/my-applications"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              My Applications
            </NavLink>
          )}

          {/* Recruiter-only navigation */}
          {isRecruiter && (
            <NavLink
              to="/recruiter"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={16} style={{ marginRight: 4, display: 'inline' }} />
              Recruiter Dashboard
            </NavLink>
          )}

          {/* Admin-only navigation */}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Shield size={16} style={{ marginRight: 4, display: 'inline' }} />
              Admin
            </NavLink>
          )}

          {/* Any authenticated user can view/edit profile */}
          {authenticated && (
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              My Profile
            </NavLink>
          )}
        </div>

        <div className="navbar-actions">
          {authenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Hi, <strong>{user?.name || user?.username}</strong>
              </span>
              <button className="btn btn-secondary btn-sm" onClick={() => logout()}>
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => login()}>
                <LogIn size={14} />
                Sign In
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => register()}>
                Register
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
