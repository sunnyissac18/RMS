import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  MapPin, Briefcase, Clock, DollarSign, Building2,
  ArrowLeft, Send, X, Users,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const formatSalary = (min, max) => {
  if (!min && !max) return 'Not disclosed'
  const fmt = (v) => `$${Number(v).toLocaleString()}`
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  if (min) return `From ${fmt(min)}`
  return `Up to ${fmt(max)}`
}

function ApplyModal({ job, onClose, onSuccess }) {
  const [coverLetter, setCoverLetter] = useState('')
  const [resumeUrl, setResumeUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/applications', {
        jobId: job.id,
        coverLetter,
        resumeUrl,
      })
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Apply — {job.title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Resume URL (optional)</label>
            <input
              className="form-input"
              placeholder="https://your-resume-link.pdf"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Cover Letter</label>
            <textarea
              className="form-textarea"
              rows={6}
              placeholder="Tell us why you're a great fit…"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              required
            />
          </div>
          {error && (
            <p style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {error}
            </p>
          )}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={15} />
              {loading ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { authenticated, hasRole, login } = useAuth()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showApply, setShowApply] = useState(false)
  const [applied, setApplied] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then((r) => setJob(r.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 4000)
  }

  const handleApplySuccess = () => {
    setShowApply(false)
    setApplied(true)
    showToast('Application submitted successfully! 🎉')
  }

  if (loading) return <div className="spinner-container"><div className="spinner" /></div>
  if (!job) return null

  const canApply = authenticated && hasRole('candidate')

  return (
    <div className="fade-in">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Jobs
      </button>

      <div className="job-detail">
        <div className="card job-detail-header" style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div className="company-logo" style={{ width: 64, height: 64, fontSize: '1.5rem', flexShrink: 0 }}>
            {job.companyLogoUrl
              ? <img src={job.companyLogoUrl} alt={job.companyName} style={{ width: '100%', borderRadius: 8 }} />
              : (job.companyName || 'C').charAt(0).toUpperCase()}
          </div>
          <div className="job-detail-info" style={{ flex: 1 }}>
            <h1>{job.title}</h1>
            <p className="company-name" style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              <Building2 size={14} style={{ display: 'inline', marginRight: 4 }} />
              {job.companyName}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {job.location && <span><MapPin size={14} style={{ display: 'inline', marginRight: 3 }} />{job.location}</span>}
              <span><Briefcase size={14} style={{ display: 'inline', marginRight: 3 }} />{job.type?.replace('_', ' ')}</span>
              <span><DollarSign size={14} style={{ display: 'inline', marginRight: 3 }} />{formatSalary(job.salaryMin, job.salaryMax)}</span>
              <span><Users size={14} style={{ display: 'inline', marginRight: 3 }} />{job.applicationCount} applicants</span>
              <span><Clock size={14} style={{ display: 'inline', marginRight: 3 }} />Posted {new Date(job.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div>
            {applied ? (
              <span className="badge badge-success" style={{ fontSize: '0.8rem', padding: '0.4rem 0.9rem' }}>
                ✓ Applied
              </span>
            ) : canApply ? (
              <button className="btn btn-primary" onClick={() => setShowApply(true)}>
                <Send size={15} /> Apply Now
              </button>
            ) : !authenticated ? (
              <button className="btn btn-primary" onClick={() => login()}>
                Sign In to Apply
              </button>
            ) : null}
          </div>
        </div>

        {job.skills?.length > 0 && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>Required Skills</h2>
            <div className="job-card-skills">
              {[...job.skills].map((s) => (
                <span key={s} className="skill-tag" style={{ fontSize: '0.8rem', padding: '0.25rem 0.65rem' }}>{s}</span>
              ))}
            </div>
          </div>
        )}

        <div className="card job-detail-body">
          <h2>Job Description</h2>
          <p style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
            {job.description}
          </p>
        </div>
      </div>

      {showApply && (
        <ApplyModal
          job={job}
          onClose={() => setShowApply(false)}
          onSuccess={handleApplySuccess}
        />
      )}

      {toast && (
        <div className="toast-container">
          <div className="toast toast-success">{toast}</div>
        </div>
      )}
    </div>
  )
}
