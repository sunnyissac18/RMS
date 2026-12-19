import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MapPin, DollarSign, Calendar, Building, Briefcase, CheckCircle, ArrowLeft } from 'lucide-react';

export const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authenticated, hasRole, login } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');

  // Application form state
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');

  useEffect(() => {
    fetchJob();
  }, [id, authenticated]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data);

      if (authenticated && !hasRole('recruiter') && !hasRole('admin')) {
        try {
          const appsRes = await api.get('/applications/my');
          if (Array.isArray(appsRes.data)) {
            const hasApplied = appsRes.data.some((a) => a.jobId === Number(id));
            if (hasApplied) {
              setApplied(true);
            }
          }
        } catch (e) {
          console.error('Failed to check application status', e);
        }
      }
    } catch (err) {
      console.error('Failed to load job', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    setApplying(true);
    try {
      await api.post('/applications', {
        jobId: job.id,
        coverLetter,
        resumeUrl,
      });
      setApplied(true);
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application. You may have already applied.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="card empty-state">
        <h2>Job not found</h2>
        <Link to="/" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          Back to Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="job-detail fade-in">
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Jobs
      </Link>

      <div className="card job-detail-header">
        <div className="company-logo" style={{ width: 56, height: 56, fontSize: '1.5rem' }}>
          {job.companyName ? job.companyName.charAt(0).toUpperCase() : 'J'}
        </div>
        <div className="job-detail-info" style={{ flex: 1 }}>
          <h1>{job.title}</h1>
          <div className="company-name">{job.companyName || 'Confidential'}</div>

          <div className="job-card-meta" style={{ marginTop: '0.75rem' }}>
            {job.location && (
              <span>
                <MapPin size={16} /> {job.location}
              </span>
            )}
            <span>
              <Briefcase size={16} /> {(job.type || job.jobType)?.replace('_', ' ')}
            </span>
            {job.salaryMin && (
              <span>
                <DollarSign size={16} /> ${Number(job.salaryMin).toLocaleString()} - ${job.salaryMax ? Number(job.salaryMax).toLocaleString() : ''}
              </span>
            )}
            <span>
              <Calendar size={16} /> Posted {new Date(job.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div>
          {applied ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)', padding: '0.6rem 1.25rem', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
              <CheckCircle size={18} /> Applied
            </div>
          ) : authenticated ? (
            !hasRole('recruiter') && !hasRole('admin') ? (
              <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)}>
                Apply Now
              </button>
            ) : (
              <span className="badge badge-warning">Logged in as {hasRole('recruiter') ? 'Recruiter' : 'Admin'}</span>
            )
          ) : (
            <button className="btn btn-primary btn-lg" onClick={() => login()}>
              Sign In to Apply
            </button>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="job-detail-body">
          <h2>Job Description</h2>
          <div>{job.description}</div>
        </div>

        {job.requirements && (
          <div className="job-detail-body">
            <h2>Requirements</h2>
            <div>{job.requirements}</div>
          </div>
        )}

        {job.skills && (Array.isArray(job.skills) ? job.skills : []).length > 0 && (
          <div className="job-detail-body">
            <h2>Required Skills</h2>
            <div className="job-card-skills" style={{ gap: '0.5rem', marginTop: '0.5rem' }}>
              {(Array.isArray(job.skills) ? job.skills : []).map((s, idx) => (
                <span key={idx} className="skill-tag" style={{ padding: '0.35rem 0.8rem', fontSize: '0.85rem' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Apply for {job.title}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>

            {error && (
              <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: 8, marginBottom: '1rem', fontSize: '0.875rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleApply}>
              <div className="form-group">
                <label className="form-label">Resume / Portfolio URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://linkedin.com/in/... or Google Drive link"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Cover Note / Introduction</label>
                <textarea
                  className="form-textarea"
                  rows="4"
                  placeholder="Briefly introduce yourself and why you're a good fit..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
