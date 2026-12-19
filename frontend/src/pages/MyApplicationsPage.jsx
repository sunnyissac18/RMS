import React, { useEffect, useState } from 'react'
import { Briefcase, Clock, FileText, Building2 } from 'lucide-react'
import api from '../services/api'

const statusBadge = (status) => {
  const map = {
    PENDING: 'badge-warning',
    SHORTLISTED: 'badge-primary',
    ACCEPTED: 'badge-success',
    REJECTED: 'badge-danger',
  }
  return map[status] || 'badge-primary'
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/applications/my')
      .then((r) => setApplications(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner-container"><div className="spinner" /></div>

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>My Applications</h1>
        <p>Track the status of all your job applications.</p>
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <FileText />
          <h3>No applications yet</h3>
          <p>Start applying to jobs to see them here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {applications.map((app) => (
            <div key={app.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>{app.jobTitle}</h3>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <span><Building2 size={13} style={{ display: 'inline', marginRight: 4 }} />{app.companyName}</span>
                    <span><Clock size={13} style={{ display: 'inline', marginRight: 4 }} />Applied {new Date(app.appliedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className={`badge ${statusBadge(app.status)}`}>{app.status}</span>
              </div>

              {app.coverLetter && (
                <div style={{ marginTop: '0.85rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Cover Letter</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                    {app.coverLetter.length > 300 ? app.coverLetter.slice(0, 300) + '…' : app.coverLetter}
                  </p>
                </div>
              )}

              {app.resumeUrl && (
                <a
                  href={app.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <FileText size={14} /> View Resume
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
