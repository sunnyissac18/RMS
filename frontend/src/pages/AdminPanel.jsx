import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, Briefcase, Building, Cpu, Trash2, Mail, Phone, Edit, User } from 'lucide-react';

export const AdminPanel = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalCompanies: 0,
  });
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, skillsRes, profileRes] = await Promise.allSettled([
        api.get('/admin/stats'),
        api.get('/skills'),
        api.get('/profile/me'),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (skillsRes.status === 'fulfilled') setSkills(skillsRes.value.data);
      if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    try {
      const res = await api.post('/skills', { name: newSkill.trim() });
      setSkills([...skills, res.data]);
      setNewSkill('');
    } catch (err) {
      alert('Failed to add skill: ' + (err.response?.data?.message || err.message));
    }
  };

  const adminName = profile?.fullName || user?.name || user?.username || 'Admin User';
  const initial = adminName.charAt(0).toUpperCase();

  return (
    <div className="fade-in">
      {/* Admin Personal Profile Banner */}
      <div className="dashboard-user-card">
        <div className="dashboard-user-info">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--danger), var(--warning))',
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
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>{adminName}</h2>
              <span className="badge badge-danger" style={{ fontSize: '0.75rem' }}>
                System Administrator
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
              <span style={{ color: 'var(--text-accent)' }}>• Full Platform Access</span>
            </div>
          </div>
        </div>

        <div>
          <Link to="/profile" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Edit size={14} /> Edit Profile
          </Link>
        </div>
      </div>

      <div className="page-header">
        <h1>Platform Administration</h1>
        <p>Monitor platform statistics, manage global taxonomies, and maintain system integrity.</p>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Registered Users</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.totalJobs}</div>
          <div className="stat-label">Total Jobs</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.totalApplications}</div>
          <div className="stat-label">Applications Submitted</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.totalCompanies}</div>
          <div className="stat-label">Partner Companies</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={18} /> Global Skills Registry
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Predefined skills used by recruiters to tag openings and candidates to filter jobs.
          </p>

          <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Kubernetes, GraphQL, Rust"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Add
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxHeight: 300, overflowY: 'auto' }}>
            {skills.map((s) => (
              <span
                key={s.id}
                className="skill-tag"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} /> Role Matrix & Security
          </h2>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
            <p><strong>Admin:</strong> Full access to system metrics, skill management, and user auditing.</p>
            <p style={{ marginTop: '0.5rem' }}><strong>Recruiter:</strong> Post jobs, create company profiles, review and update applicant status.</p>
            <p style={{ marginTop: '0.5rem' }}><strong>Candidate:</strong> Self-registered default role. Search jobs, submit applications with resume, and track application pipeline.</p>
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <span className="badge badge-success">Keycloak 25.0 RBAC</span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                All authorization claims are extracted server-side from JWT <code>realm_access.roles</code>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
