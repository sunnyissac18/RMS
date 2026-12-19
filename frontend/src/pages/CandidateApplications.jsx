import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Building, MapPin, Calendar, Clock, User, Mail, Phone, Edit, CheckCircle, Clock3, XCircle } from 'lucide-react';

export const CandidateApplications = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCandidateDashboard();
  }, []);

  const loadCandidateDashboard = async () => {
    try {
      setLoading(true);
      const [appsRes, profileRes] = await Promise.allSettled([
        api.get('/applications/my'),
        api.get('/profile/me'),
      ]);

      if (appsRes.status === 'fulfilled') {
        setApplications(Array.isArray(appsRes.value.data) ? appsRes.value.data : []);
      }
      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return <span className="badge badge-success">Accepted</span>;
      case 'REJECTED':
        return <span className="badge badge-danger">Rejected</span>;
      case 'UNDER_REVIEW':
        return <span className="badge badge-accent">Under Review</span>;
      default:
        return <span className="badge badge-warning">Pending</span>;
    }
  };

  const candidateName = profile?.fullName || user?.name || user?.username || 'Candidate';
  const initial = candidateName.charAt(0).toUpperCase();

  const acceptedCount = applications.filter((a) => a.status === 'ACCEPTED').length;
  const rejectedCount = applications.filter((a) => a.status === 'REJECTED').length;
  const pendingCount = applications.filter((a) => a.status === 'PENDING' || !a.status).length;

  return (
    <div className="fade-in">
      {/* Candidate Personal Details & Profile Banner */}
      <div className="dashboard-user-card">
        <div className="dashboard-user-info">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary-600), var(--accent-500))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              fontWeight: 800,
              color: 'white',
              flexShrink: 0,
            }}
          >
            {initial}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>{candidateName}</h2>
              <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
                Candidate (Job Seeker)
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Mail size={14} color="var(--primary-400)" /> {profile?.email || user?.email}
              </span>
              {profile?.phone && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Phone size={14} color="var(--primary-400)" /> {profile.phone}
                </span>
              )}
              {profile?.headline && (
                <span style={{ color: 'var(--text-accent)', fontWeight: 500 }}>
                  • {profile.headline}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <Link to="/profile" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Edit size={14} /> Edit Profile
          </Link>
        </div>
      </div>

      {/* Candidate Application Metrics */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-value">{applications.length}</div>
          <div className="stat-label">Total Applied</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {acceptedCount}
          </div>
          <div className="stat-label">Accepted</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {pendingCount}
          </div>
          <div className="stat-label">Under Review / Pending</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--danger)' }}>
            {rejectedCount}
          </div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      <div className="page-header" style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>Application Pipeline</h2>
        <p>Real-time review updates on all positions you have applied for.</p>
      </div>

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : applications.length === 0 ? (
        <div className="card empty-state">
          <Briefcase />
          <h3>No applications submitted yet</h3>
          <p>Explore thousands of open opportunities and start applying today!</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Applied Date</th>
                <th>Review Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td style={{ fontWeight: 600 }}>{app.jobTitle}</td>
                  <td>{app.companyName}</td>
                  <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                  <td>{getStatusBadge(app.status)}</td>
                  <td>
                    <Link to={`/jobs/${app.jobId}`} className="btn btn-secondary btn-sm">
                      View Job
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
