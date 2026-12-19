import React, { useEffect, useState } from 'react'
import { User, Mail, Phone, Link as LinkIcon, Edit2, Save, X } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState({ msg: '', type: '' })

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: '' }), 4000)
  }

  useEffect(() => {
    api.get('/profile/me')
      .then((r) => {
        setProfile(r.data)
        setForm({
          fullName: r.data.fullName || '',
          phone: r.data.phone || '',
          resumeUrl: r.data.resumeUrl || '',
        })
      })
      .catch(() => showToast('Failed to load profile', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const r = await api.put('/profile/me', form)
      setProfile(r.data)
      setEditing(false)
      showToast('Profile updated!')
    } catch {
      showToast('Failed to save profile', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="spinner-container"><div className="spinner" /></div>

  const initials = (profile?.fullName || user?.name || '?').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and resume.</p>
      </div>

      <div className="profile-card">
        <div className="card">
          <div className="profile-avatar">{initials}</div>

          {editing ? (
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Your full name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={profile?.email || user?.email || ''} disabled style={{ opacity: 0.6 }} />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Email is managed by your identity provider.</small>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 234 567 890"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Resume URL</label>
                <input
                  className="form-input"
                  value={form.resumeUrl}
                  onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                  placeholder="https://link-to-your-resume.pdf"
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
                  <X size={15} /> Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>{profile?.fullName || user?.name || 'No name set'}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {profile?.role || 'User'}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <Mail size={16} />
                  <span>{profile?.email || user?.email || '—'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <Phone size={16} />
                  <span>{profile?.phone || '—'}</span>
                </div>
                {profile?.resumeUrl && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                    <LinkIcon size={16} style={{ color: 'var(--text-secondary)' }} />
                    <a href={profile.resumeUrl} target="_blank" rel="noreferrer">View Resume</a>
                  </div>
                )}
              </div>

              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setEditing(true)}>
                <Edit2 size={15} /> Edit Profile
              </button>
            </>
          )}
        </div>
      </div>

      {toast.msg && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
        </div>
      )}
    </div>
  )
}
