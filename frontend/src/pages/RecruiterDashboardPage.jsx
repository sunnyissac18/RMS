import React, { useEffect, useState, useCallback } from 'react'
import {
  PlusCircle, Briefcase, Building2, Trash2, Edit2,
  Users, X, Save, ChevronDown, Eye,
} from 'lucide-react'
import api from '../services/api'

/* ─── Helpers ─── */
const statusBadge = (status) => ({
  PENDING: 'badge-warning',
  SHORTLISTED: 'badge-primary',
  ACCEPTED: 'badge-success',
  REJECTED: 'badge-danger',
})[status] || 'badge-primary'

const JOB_TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']
const APP_STATUSES = ['PENDING', 'SHORTLISTED', 'ACCEPTED', 'REJECTED']

/* ─── Company Modal ─── */
function CompanyModal({ company, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: company?.name || '',
    description: company?.description || '',
    website: company?.website || '',
    logoUrl: company?.logoUrl || '',
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (company) {
        await api.put(`/companies/${company.id}`, form)
      } else {
        await api.post('/companies', form)
      }
      onSaved()
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{company ? 'Edit Company' : 'New Company'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Website</label>
            <input className="form-input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
          </div>
          <div className="form-group">
            <label className="form-label">Logo URL</label>
            <input className="form-input" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} placeholder="https://..." />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} /> {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Job Modal ─── */
function JobModal({ job, companies, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: job?.title || '',
    description: job?.description || '',
    location: job?.location || '',
    type: job?.type || 'FULL_TIME',
    salaryMin: job?.salaryMin || '',
    salaryMax: job?.salaryMax || '',
    companyId: job?.companyId || (companies[0]?.id ?? ''),
    skillIds: [],
  })
  const [skills, setSkills] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/skills').then((r) => setSkills(r.data)).catch(console.error)
  }, [])

  const toggleSkill = (id) => {
    setForm((prev) => ({
      ...prev,
      skillIds: prev.skillIds.includes(id)
        ? prev.skillIds.filter((s) => s !== id)
        : [...prev.skillIds, id],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        companyId: Number(form.companyId),
      }
      if (job) {
        await api.put(`/jobs/${job.id}`, payload)
      } else {
        await api.post('/jobs', payload)
      }
      onSaved()
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <h2 className="modal-title">{job ? 'Edit Job' : 'Post a Job'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Company *</label>
              <select className="form-select" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} required>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Job Type</label>
              <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, Country or Remote" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Salary Min ($)</label>
              <input type="number" className="form-input" value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Salary Max ($)</label>
              <input type="number" className="form-input" value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-textarea" rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          {skills.length > 0 && (
            <div className="form-group">
              <label className="form-label">Required Skills</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {skills.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSkill(s.id)}
                    className={`skill-tag ${form.skillIds.includes(s.id) ? 'skill-tag-selected' : ''}`}
                    style={{
                      cursor: 'pointer',
                      padding: '0.3rem 0.7rem',
                      fontSize: '0.8rem',
                      border: form.skillIds.includes(s.id) ? '1px solid var(--primary-500)' : '1px solid transparent',
                      background: form.skillIds.includes(s.id) ? 'rgba(99,102,241,0.25)' : 'rgba(99,102,241,0.1)',
                    }}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} /> {saving ? 'Saving…' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Applications Drawer ─── */
function ApplicationsDrawer({ job, onClose }) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchApps = useCallback(() => {
    setLoading(true)
    api.get(`/applications/job/${job.id}`)
      .then((r) => setApps(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [job.id])

  useEffect(() => { fetchApps() }, [fetchApps])

  const updateStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status })
      fetchApps()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 700, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Applications — {job.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>{apps.length} total</p>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        {loading ? (
          <div className="spinner-container"><div className="spinner" /></div>
        ) : apps.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <Users />
            <h3>No applications yet</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {apps.map((app) => (
              <div key={app.id} style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <div>
                    <strong style={{ fontSize: '0.95rem' }}>{app.applicantName}</strong>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{app.applicantEmail}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className={`badge ${statusBadge(app.status)}`}>{app.status}</span>
                    <select
                      className="form-select"
                      style={{ width: 'auto', padding: '0.3rem 2rem 0.3rem 0.5rem', fontSize: '0.75rem' }}
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                    >
                      {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                {app.coverLetter && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    {app.coverLetter.length > 200 ? app.coverLetter.slice(0, 200) + '…' : app.coverLetter}
                  </p>
                )}
                {app.resumeUrl && (
                  <a href={app.resumeUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.78rem', color: 'var(--primary-400)' }}>
                    View Resume →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Main Page ─── */
export default function RecruiterDashboardPage() {
  const [jobs, setJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('jobs')
  const [showJobModal, setShowJobModal] = useState(false)
  const [showCompanyModal, setShowCompanyModal] = useState(false)
  const [editJob, setEditJob] = useState(null)
  const [editCompany, setEditCompany] = useState(null)
  const [viewApps, setViewApps] = useState(null)
  const [toast, setToast] = useState({ msg: '', type: '' })

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: '' }), 4000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [jobsRes, companiesRes] = await Promise.all([
        api.get('/jobs/my'),
        api.get('/companies/my'),
      ])
      setJobs(jobsRes.data)
      setCompanies(companiesRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const deleteJob = async (id) => {
    if (!confirm('Delete this job posting?')) return
    try {
      await api.delete(`/jobs/${id}`)
      showToast('Job deleted.')
      fetchData()
    } catch { showToast('Failed to delete job.', 'error') }
  }

  const deleteCompany = async (id) => {
    if (!confirm('Delete this company?')) return
    try {
      await api.delete(`/companies/${id}`)
      showToast('Company deleted.')
      fetchData()
    } catch { showToast('Failed to delete company.', 'error') }
  }

  const onModalSaved = (which) => {
    setShowJobModal(false)
    setShowCompanyModal(false)
    setEditJob(null)
    setEditCompany(null)
    showToast(`${which} saved!`)
    fetchData()
  }

  if (loading) return <div className="spinner-container"><div className="spinner" /></div>

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <h1>Recruiter Dashboard</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowCompanyModal(true)}>
            <Building2 size={15} /> Add Company
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowJobModal(true)}
            disabled={companies.length === 0}
            title={companies.length === 0 ? 'Create a company first' : ''}
          >
            <PlusCircle size={15} /> Post Job
          </button>
        </div>
      </div>

      {companies.length === 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'var(--warning)', background: 'rgba(245,158,11,0.05)' }}>
          <p style={{ color: 'var(--warning)', fontSize: '0.9rem' }}>
            ⚠️ You need to create at least one company before posting jobs.
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-value">{jobs.length}</div>
          <div className="stat-label">Job Postings</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{companies.length}</div>
          <div className="stat-label">Companies</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{jobs.reduce((s, j) => s + j.applicationCount, 0)}</div>
          <div className="stat-label">Total Applications</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
        {['jobs', 'companies'].map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`nav-link ${activeTab === t ? 'active' : ''}`}
            style={{ borderRadius: 0, borderBottom: activeTab === t ? '2px solid var(--primary-500)' : '2px solid transparent', marginBottom: -1 }}
          >
            {t === 'jobs' ? <><Briefcase size={14} style={{ display: 'inline', marginRight: 4 }} />Jobs ({jobs.length})</> : <><Building2 size={14} style={{ display: 'inline', marginRight: 4 }} />Companies ({companies.length})</>}
          </button>
        ))}
      </div>

      {/* Jobs Tab */}
      {activeTab === 'jobs' && (
        jobs.length === 0 ? (
          <div className="empty-state">
            <Briefcase />
            <h3>No job postings yet</h3>
            <p>Click "Post Job" to create your first listing.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applications</th>
                  <th>Posted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td><strong>{job.title}</strong></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{job.companyName}</td>
                    <td><span className="badge badge-primary">{job.type?.replace('_', ' ')}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{job.location || '—'}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setViewApps(job)}
                        style={{ padding: '0.2rem 0.5rem', gap: '0.3rem' }}
                      >
                        <Users size={13} /> {job.applicationCount}
                      </button>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => { setEditJob(job); setShowJobModal(true) }} title="Edit">
                          <Edit2 size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteJob(job.id)} title="Delete">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Companies Tab */}
      {activeTab === 'companies' && (
        companies.length === 0 ? (
          <div className="empty-state">
            <Building2 />
            <h3>No companies yet</h3>
            <p>Click "Add Company" to create one.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Website</th>
                  <th>Jobs</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div className="company-logo" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>
                          {c.logoUrl ? <img src={c.logoUrl} alt="" style={{ width: '100%', borderRadius: 4 }} /> : c.name.charAt(0)}
                        </div>
                        <strong>{c.name}</strong>
                      </div>
                    </td>
                    <td>
                      {c.website
                        ? <a href={c.website} target="_blank" rel="noreferrer" style={{ fontSize: '0.85rem' }}>{c.website}</a>
                        : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td>{c.jobCount}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => { setEditCompany(c); setShowCompanyModal(true) }}>
                          <Edit2 size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteCompany(c.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Modals */}
      {showJobModal && (
        <JobModal
          job={editJob}
          companies={companies}
          onClose={() => { setShowJobModal(false); setEditJob(null) }}
          onSaved={() => onModalSaved('Job')}
        />
      )}

      {showCompanyModal && (
        <CompanyModal
          company={editCompany}
          onClose={() => { setShowCompanyModal(false); setEditCompany(null) }}
          onSaved={() => onModalSaved('Company')}
        />
      )}

      {viewApps && (
        <ApplicationsDrawer job={viewApps} onClose={() => setViewApps(null)} />
      )}

      {toast.msg && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
        </div>
      )}
    </div>
  )
}
