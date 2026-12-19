import React, { useEffect, useState } from 'react'
import { Users, Briefcase, Building2, FileText, Shield, Mail, Phone, Clock } from 'lucide-react'
import api from '../services/api'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
    ])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data)
        setUsers(usersRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner-container"><div className="spinner" /></div>

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: <Users size={22} />, color: 'var(--primary-400)' },
    { label: 'Total Jobs', value: stats?.totalJobs ?? 0, icon: <Briefcase size={22} />, color: 'var(--accent-400)' },
    { label: 'Companies', value: stats?.totalCompanies ?? 0, icon: <Building2 size={22} />, color: 'var(--success)' },
    { label: 'Applications', value: stats?.totalApplications ?? 0, icon: <FileText size={22} />, color: 'var(--warning)' },
  ]

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={24} style={{ color: 'var(--primary-400)' }} /> Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Platform overview and user management.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {statCards.map((s) => (
          <div key={s.label} className="card stat-card">
            <div style={{ color: s.color, marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>{s.icon}</div>
            <div className="stat-value">{s.value.toLocaleString()}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
        <button
          className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
          style={{ borderRadius: 0, borderBottom: activeTab === 'overview' ? '2px solid var(--primary-500)' : '2px solid transparent', marginBottom: -1 }}
        >
          Overview
        </button>
        <button
          className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
          style={{ borderRadius: 0, borderBottom: activeTab === 'users' ? '2px solid var(--primary-500)' : '2px solid transparent', marginBottom: -1 }}
        >
          <Users size={14} style={{ display: 'inline', marginRight: 4 }} />Users ({users.length})
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Platform Summary</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            {statCards.map((s) => (
              <div key={s.label} style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: s.color }}>
                  {s.icon}
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{s.label}</span>
                </div>
                <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{s.value.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        users.length === 0 ? (
          <div className="empty-state">
            <Users />
            <h3>No users found</h3>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Resume</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div
                          style={{
                            width: 30, height: 30, borderRadius: '50%',
                            background: 'linear-gradient(135deg, var(--primary-600), var(--accent-500))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.75rem', fontWeight: 700, color: 'white', flexShrink: 0,
                          }}
                        >
                          {(u.fullName || u.email || '?').charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600 }}>{u.fullName || '—'}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Mail size={12} /> {u.email || '—'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Phone size={12} /> {u.phone || '—'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'recruiter' ? 'badge-primary' : 'badge-accent'}`}>
                        {u.role || 'user'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </span>
                    </td>
                    <td>
                      {u.resumeUrl
                        ? <a href={u.resumeUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: 'var(--primary-400)' }}>View →</a>
                        : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  )
}
