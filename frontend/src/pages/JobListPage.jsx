import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Briefcase, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../services/api'

const formatSalary = (min, max) => {
  if (!min && !max) return null
  const fmt = (v) => {
    if (v >= 100000) return `$${(v / 1000).toFixed(0)}k`
    return `$${Number(v).toLocaleString()}`
  }
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  if (min) return `From ${fmt(min)}`
  return `Up to ${fmt(max)}`
}

const JobCard = ({ job, onClick }) => (
  <div className="card job-card" onClick={onClick} style={{ cursor: 'pointer' }}>
    <div className="job-card-header">
      <div className="job-card-company">
        {job.companyLogoUrl ? (
          <img src={job.companyLogoUrl} alt={job.companyName} className="company-logo" />
        ) : (
          <div className="company-logo">
            {(job.companyName || 'C').charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <div className="job-card-title">{job.title}</div>
          <div className="job-card-company-name">{job.companyName}</div>
        </div>
      </div>
      <span className={`badge badge-${job.type === 'FULL_TIME' ? 'primary' : job.type === 'PART_TIME' ? 'accent' : 'warning'}`}>
        {job.type?.replace('_', ' ')}
      </span>
    </div>

    <div className="job-card-meta">
      {job.location && (
        <span><MapPin size={13} /> {job.location}</span>
      )}
      <span><Briefcase size={13} /> {job.applicationCount} applied</span>
      <span><Clock size={13} /> {new Date(job.createdAt).toLocaleDateString()}</span>
    </div>

    {job.skills?.length > 0 && (
      <div className="job-card-skills">
        {[...job.skills].slice(0, 4).map((s) => (
          <span key={s} className="skill-tag">{s}</span>
        ))}
        {job.skills.length > 4 && (
          <span className="skill-tag">+{job.skills.length - 4}</span>
        )}
      </div>
    )}

    <div className="job-card-footer">
      <span className="job-card-salary">
        {formatSalary(job.salaryMin, job.salaryMax) || 'Salary not disclosed'}
      </span>
      <button className="btn btn-primary btn-sm">View</button>
    </div>
  </div>
)

export default function JobListPage() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [inputVal, setInputVal] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: 12 }
      if (search) params.search = search
      const res = await api.get('/jobs', { params })
      setJobs(res.data.content || [])
      setTotalPages(res.data.totalPages || 0)
      setTotalElements(res.data.totalElements || 0)
    } catch (err) {
      console.error('Failed to load jobs', err)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(inputVal)
    setPage(0)
  }

  return (
    <div className="fade-in">
      <div className="hero">
        <h1>Find Your Dream Job</h1>
        <p>Thousands of opportunities from top companies — updated daily.</p>
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <div className="search-input-wrapper">
          <Search />
          <input
            className="search-input"
            placeholder="Search jobs, skills, companies…"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">Search</button>
        {search && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => { setSearch(''); setInputVal(''); setPage(0) }}
          >
            Clear
          </button>
        )}
      </form>

      {search && (
        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          {totalElements} result{totalElements !== 1 ? 's' : ''} for <strong>"{search}"</strong>
        </p>
      )}

      {loading ? (
        <div className="spinner-container"><div className="spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <Briefcase />
          <h3>No jobs found</h3>
          <p>{search ? 'Try a different search term.' : 'Check back later for new openings.'}</p>
        </div>
      ) : (
        <>
          <div className="grid-jobs">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} onClick={() => navigate(`/jobs/${job.id}`)} />
            ))}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 0}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Page {page + 1} of {totalPages}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= totalPages - 1}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
