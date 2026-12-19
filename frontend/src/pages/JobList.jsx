import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, DollarSign, Briefcase, Building, Clock, CheckCircle } from 'lucide-react';

export const JobList = () => {
  const { authenticated, hasRole } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  useEffect(() => {
    fetchJobs();
    if (authenticated && !hasRole('recruiter') && !hasRole('admin')) {
      api.get('/applications/my')
        .then((res) => {
          if (Array.isArray(res.data)) {
            setAppliedJobIds(new Set(res.data.map((app) => app.jobId)));
          }
        })
        .catch(console.error);
    }
  }, [authenticated]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs');
      // Backend returns a Page object: { content: [...], totalPages, ... }
      // Extract the content array; fall back to res.data itself if it's already an array
      const jobList = Array.isArray(res.data) ? res.data : (res.data.content ?? []);
      setJobs(jobList);
    } catch (err) {
      console.error('Error fetching jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = (Array.isArray(jobs) ? jobs : []).filter((job) => {
    const matchesSearch =
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.companyName?.toLowerCase().includes(search.toLowerCase()) ||
      job.location?.toLowerCase().includes(search.toLowerCase()) ||
      (Array.isArray(job.skills)
        ? job.skills.some((s) => s?.toLowerCase().includes(search.toLowerCase()))
        : false);

    // Backend DTO field is "type"; support both "type" and "jobType" for safety
    const jobType = job.type ?? job.jobType;
    const matchesType = selectedType === 'ALL' || jobType === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="fade-in">
      <div className="hero">
        <h1>Discover Your Next Opportunity</h1>
        <p>Explore thousands of job openings from top tech companies and innovative startups.</p>
      </div>

      <div className="search-bar">
        <div className="search-input-wrapper">
          <Search />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, company, skill or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          style={{ maxWidth: 200 }}
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="ALL">All Job Types</option>
          <option value="FULL_TIME">Full Time</option>
          <option value="PART_TIME">Part Time</option>
          <option value="CONTRACT">Contract</option>
          <option value="REMOTE">Remote</option>
          <option value="INTERNSHIP">Internship</option>
        </select>
      </div>

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card empty-state">
          <Briefcase />
          <h3>No jobs found</h3>
          <p>Try refining your search terms or filters.</p>
        </div>
      ) : (
        <div className="grid-jobs">
          {filteredJobs.map((job) => (
            <div key={job.id} className="card job-card">
              <div className="job-card-header">
                <div className="job-card-company">
                  <div className="company-logo">
                    {job.companyName ? job.companyName.charAt(0).toUpperCase() : 'J'}
                  </div>
                  <div>
                    <h3 className="job-card-title">{job.title}</h3>
                    <div className="job-card-company-name">{job.companyName || 'Confidential'}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  {appliedJobIds.has(job.id) && (
                    <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle size={12} /> Applied
                    </span>
                  )}
                  <span className="badge badge-primary">{(job.type || job.jobType)?.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="job-card-meta">
                {job.location && (
                  <span>
                    <MapPin size={14} /> {job.location}
                  </span>
                )}
                {job.salaryMin && (
                  <span>
                    <DollarSign size={14} /> ${Number(job.salaryMin).toLocaleString()} - ${job.salaryMax ? Number(job.salaryMax).toLocaleString() : ''}
                  </span>
                )}
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineClamp: 2, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {job.description}
              </p>

              {job.skills && (Array.isArray(job.skills) ? job.skills : []).length > 0 && (
                <div className="job-card-skills">
                  {(Array.isArray(job.skills) ? job.skills : []).slice(0, 4).map((skill, idx) => (
                    <span key={idx} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                  {(Array.isArray(job.skills) ? job.skills : []).length > 4 && (
                    <span className="skill-tag">+{(Array.isArray(job.skills) ? job.skills : []).length - 4} more</span>
                  )}
                </div>
              )}

              <div className="job-card-footer">
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Posted {new Date(job.createdAt).toLocaleDateString()}
                </span>
                <Link
                  to={`/jobs/${job.id}`}
                  className={`btn ${appliedJobIds.has(job.id) ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                >
                  {appliedJobIds.has(job.id) ? '✓ Applied' : 'Apply Now'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
