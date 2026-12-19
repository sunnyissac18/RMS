import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  FileText,
  Check,
  Edit,
  ExternalLink,
  Shield,
  MapPin,
  Sparkles,
} from 'lucide-react';

export const Profile = () => {
  const { user, roles, hasRole } = useAuth();
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    headline: '',
    bio: '',
    resumeUrl: '',
    skills: '',
    role: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');

  // Primary user designation based on Keycloak roles
  const getPrimaryRole = () => {
    if (hasRole('admin')) return { title: 'System Administrator', badge: 'badge-danger' };
    if (hasRole('recruiter')) return { title: 'HR & Talent Recruiter', badge: 'badge-primary' };
    return { title: 'Candidate (Job Seeker)', badge: 'badge-success' };
  };

  const primaryRole = getPrimaryRole();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/profile/me');
      if (res.data) {
        const skillsText = Array.isArray(res.data.skills)
          ? res.data.skills.join(', ')
          : (res.data.skills || '');

        setProfile({
          fullName: res.data.fullName || user?.name || user?.username || '',
          email: res.data.email || user?.email || '',
          phone: res.data.phone || '',
          headline: res.data.headline || '',
          bio: res.data.bio || '',
          resumeUrl: res.data.resumeUrl || '',
          skills: skillsText,
          role: res.data.role || primaryRole.title,
        });

        // Default to view mode if profile has basic data
        const hasData = Boolean(
          res.data.fullName || res.data.phone || res.data.headline || res.data.resumeUrl || res.data.bio
        );
        setIsEditing(!hasData);
      }
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        fullName: profile.fullName,
        phone: profile.phone,
        headline: profile.headline,
        bio: profile.bio,
        resumeUrl: profile.resumeUrl,
        skills: profile.skills
          ? profile.skills.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      };
      const res = await api.put('/profile/me', payload);

      if (res.data) {
        const skillsText = Array.isArray(res.data.skills)
          ? res.data.skills.join(', ')
          : (res.data.skills || '');

        setProfile((prev) => ({
          ...prev,
          fullName: res.data.fullName || prev.fullName,
          email: res.data.email || prev.email,
          phone: res.data.phone || prev.phone,
          headline: res.data.headline || '',
          bio: res.data.bio || '',
          resumeUrl: res.data.resumeUrl || '',
          skills: skillsText,
        }));
      }

      setIsEditing(false);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Error updating profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const skillBadges = profile.skills
    ? profile.skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const displayName = profile.fullName || user?.name || user?.username || 'User Profile';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="fade-in" style={{ maxWidth: 840, margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1>My Account Profile</h1>
        <p>View and manage your personal details, credentials, and professional background.</p>
      </div>

      <div className="card profile-card" style={{ maxWidth: '100%' }}>
        {/* Profile Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="profile-avatar">{initial}</div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            {displayName}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
            {profile.email || user?.email}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <span className={`badge ${primaryRole.badge}`} style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem' }}>
              {primaryRole.title}
            </span>
          </div>

          {profile.headline && (
            <p style={{ fontSize: '1.05rem', color: 'var(--primary-400)', fontWeight: 600, marginTop: '0.75rem' }}>
              {profile.headline}
            </p>
          )}
        </div>

        {message && (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              background: 'rgba(16, 185, 129, 0.12)',
              color: 'var(--success)',
              borderRadius: 8,
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontWeight: 500,
            }}
          >
            <Check size={18} /> {message}
          </div>
        )}

        {!isEditing ? (
          /* View Mode: Comprehensive Structured Personal Details */
          <div className="fade-in">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              Personal & Professional Details
            </h3>

            <div className="details-grid">
              <div className="detail-item">
                <User size={18} className="detail-item-icon" />
                <div>
                  <div className="detail-item-label">Full Name</div>
                  <div className="detail-item-value">{profile.fullName || user?.name || 'Not provided'}</div>
                </div>
              </div>

              <div className="detail-item">
                <Mail size={18} className="detail-item-icon" />
                <div>
                  <div className="detail-item-label">Email Address</div>
                  <div className="detail-item-value">{profile.email || user?.email}</div>
                </div>
              </div>

              <div className="detail-item">
                <Shield size={18} className="detail-item-icon" />
                <div>
                  <div className="detail-item-label">Role / Designation</div>
                  <div className="detail-item-value">{primaryRole.title}</div>
                </div>
              </div>

              <div className="detail-item">
                <Phone size={18} className="detail-item-icon" />
                <div>
                  <div className="detail-item-label">Contact Phone</div>
                  <div className="detail-item-value">{profile.phone || 'Not added yet'}</div>
                </div>
              </div>

              <div className="detail-item">
                <Sparkles size={18} className="detail-item-icon" />
                <div>
                  <div className="detail-item-label">Professional Headline</div>
                  <div className="detail-item-value">{profile.headline || 'Not specified'}</div>
                </div>
              </div>

              <div className="detail-item">
                <FileText size={18} className="detail-item-icon" />
                <div>
                  <div className="detail-item-label">Resume / Portfolio Link</div>
                  <div className="detail-item-value">
                    {profile.resumeUrl ? (
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--primary-400)', fontWeight: 600 }}
                      >
                        Open Portfolio Link <ExternalLink size={13} />
                      </a>
                    ) : (
                      'No link uploaded'
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Skills */}
            {skillBadges.length > 0 && (
              <div style={{ marginBottom: '1.5rem', padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem', fontWeight: 700 }}>
                  Skills & Core Competencies
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {skillBadges.map((skill, idx) => (
                    <span key={idx} className="skill-tag" style={{ padding: '0.35rem 0.85rem', fontSize: '0.85rem' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Bio / Summary */}
            {profile.bio && (
              <div style={{ marginBottom: '2rem', padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem', fontWeight: 700 }}>
                  About Me / Biography
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: 0 }}>
                  {profile.bio}
                </p>
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}
              onClick={() => setIsEditing(true)}
            >
              <Edit size={16} /> Edit Personal Details
            </button>
          </div>
        ) : (
          /* Edit Mode: Form allowing update of personal and professional details */
          <form onSubmit={handleSubmit} className="fade-in">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              Edit Personal & Professional Details
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. John Doe"
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Phone</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="e.g. +1 (555) 019-2834"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Managed by Identity Provider)</label>
              <input
                type="email"
                className="form-input"
                disabled
                value={profile.email || user?.email || ''}
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Professional Headline / Role Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Senior Full Stack Engineer / Technical Lead"
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Resume / Portfolio Link</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://drive.google.com/... or portfolio URL"
                value={profile.resumeUrl}
                onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Skills (Comma separated)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Java, Spring Boot, React, Docker, MySQL, AWS"
                value={profile.skills}
                onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio / About Me</label>
              <textarea
                className="form-textarea"
                rows="4"
                placeholder="Share a short bio summarizing your experience, interests, and aspirations..."
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              ></textarea>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
