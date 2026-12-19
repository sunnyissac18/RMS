import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Users,
  Briefcase,
  Eye,
  Check,
  X,
  Building,
  DollarSign,
  User,
  Mail,
  Phone,
  Edit,
  Shield,
} from 'lucide-react';

export const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // New Job Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    location: '',
    jobType: 'FULL_TIME',
    salaryMin: '',
    salaryMax: '',
    companyId: '',
    skills: '',
  });

  // Create Company state if recruiter hasn't got one
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companyData, setCompanyData] = useState({
    name: '',
    description: '',
    website: '',
    location: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobsRes, companiesRes, profileRes] = await Promise.allSettled([
        api.get('/jobs/my'),
        api.get('/companies/my'),
        api.get('/profile/me'),
      ]);
      if (jobsRes.status === 'fulfilled') {
        setJobs(Array.isArray(jobsRes.value.data) ? jobsRes.value.data : []);
      }
      if (companiesRes.status === 'fulfilled') {
        const companyList = Array.isArray(companiesRes.value.data) ? companiesRes.value.data : [];
        setCompanies(companyList);
        if (companyList.length > 0 && !formData.companyId) {
          setFormData((prev) => ({ ...prev, companyId: companyList[0].id }));
        }
      }
      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data);
      }
    } catch (err) {
      console.error('Error loading dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      if (companies.length > 0) {
        await api.put(`/companies/${companies[0].id}`, companyData);
      } else {
        await api.post('/companies', companyData);
      }
      setShowCompanyModal(false);
      await loadData();
    } catch (err) {
      alert('Failed to save company: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        type: formData.jobType,
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : null,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : null,
        companyId: Number(formData.companyId),
        skills: formData.skills ? formData.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
      };
      await api.post('/jobs', payload);
      setShowCreateModal(false);
      setFormData({
        title: '',
        description: '',
        requirements: '',
        location: '',
        jobType: 'FULL_TIME',
        salaryMin: '',
        salaryMax: '',
        companyId: companies[0]?.id || '',
        skills: '',
      });
      await loadData();
    } catch (err) {
      alert('Failed to post job: ' + (err.response?.data?.message || err.message));
    }
  };

  const viewApplicants = async (job) => {
    setSelectedJob(job);
    try {
      setLoadingApplicants(true);
      const res = await api.get(`/applications/job/${job.id}`);
      setApplicants(res.data);
    } catch (err) {
      console.error('Failed to load applicants', err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const updateApplicationStatus = async (appId, newStatus) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status: newStatus });
      setApplicants((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
      );
      await loadData();
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="fade-in">
      {/* Recruiter Personal & Company Profile Banner */}
      <div className="dashboard-user-card">
        <div className="dashboard-user-info">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary-600), var(--accent-500))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              fontWeight: 800,
              color: 'white',
              flexShrink: 0,
            }}
          >
            {(profile?.fullName || user?.name || user?.username || 'R').charAt(0).toUpperCase()}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
                {profile?.fullName || user?.name || user?.username || 'Jane Smith'}
              </h2>
              <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                HR & Talent Acquisition
              </span>
              {companies.length > 0 && (
                <span className="badge badge-accent" style={{ fontSize: '0.75rem' }}>
                  {companies[0].name}
                </span>
              )}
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
              {companies.length > 0 && companies[0].website && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Building size={14} color="var(--primary-400)" /> {companies[0].website}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <Link to="/profile" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Edit size={14} /> Edit Profile
          </Link>
        </div>
      </div>

      <div className="dashboard-header">
        <div>
          <h1>Recruiter Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Manage your listings, review applicants, and connect with top candidates.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {companies.length === 0 ? (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setCompanyData({ name: '', description: '', website: '', location: '', logoUrl: '' });
                setShowCompanyModal(true);
              }}
            >
              <Building size={16} /> Add Company
            </button>
          ) : (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setCompanyData({
                  name: companies[0].name || '',
                  description: companies[0].description || '',
                  website: companies[0].website || '',
                  location: '',
                  logoUrl: companies[0].logoUrl || '',
                });
                setShowCompanyModal(true);
              }}
            >
              <Building size={16} /> Edit Company ({companies[0].name})
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
            disabled={companies.length === 0}
            title={companies.length === 0 ? 'Register a company first' : ''}
          >
            <Plus size={16} /> Post New Job
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-value">{jobs.length}</div>
          <div className="stat-label">Active Listings</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">
            {jobs.reduce((acc, j) => acc + (j.applicationCount || 0), 0)}
          </div>
          <div className="stat-label">Total Applicants</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{companies.length}</div>
          <div className="stat-label">Companies Managed</div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Your Job Openings</h2>

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="card empty-state">
          <Briefcase />
          <h3>No jobs posted yet</h3>
          <p>Click "Post New Job" above to create your first opening.</p>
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
                <th>Status</th>
                <th>Applicants</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td style={{ fontWeight: 600 }}>{job.title}</td>
                  <td>{job.companyName}</td>
                  <td>
                    <span className="badge badge-primary">{(job.type || job.jobType)?.replace('_', ' ')}</span>
                  </td>
                  <td>{job.location || 'Remote'}</td>
                  <td>
                    <span className="badge badge-success">{job.status}</span>
                  </td>
                  <td>
                    <strong>{job.applicationCount || 0}</strong> applicants
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => viewApplicants(job)}
                    >
                      <Users size={14} /> View Candidates
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Applicants Modal */}
      {selectedJob && (
        <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
          <div className="modal" style={{ maxWidth: 750 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Applicants for {selectedJob.title}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedJob(null)}>
                ✕
              </button>
            </div>

            {loadingApplicants ? (
              <div className="spinner-container">
                <div className="spinner"></div>
              </div>
            ) : applicants.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <p>No candidates have applied to this role yet.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Resume</th>
                      <th>Cover Note</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <strong>{app.applicantName || 'Candidate'}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {app.applicantEmail}
                          </div>
                        </td>
                        <td>
                          {app.resumeUrl ? (
                            <a
                              href={app.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{ textDecoration: 'underline' }}
                            >
                              View Link
                            </a>
                          ) : (
                            'N/A'
                          )}
                        </td>
                        <td style={{ maxWidth: 200, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {app.coverLetter || 'None'}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              app.status === 'ACCEPTED'
                                ? 'badge-success'
                                : app.status === 'REJECTED'
                                ? 'badge-danger'
                                : 'badge-warning'
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td>
                          {app.status === 'PENDING' ? (
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button
                                className="btn btn-sm btn-secondary"
                                title="Accept Candidate"
                                onClick={() => updateApplicationStatus(app.id, 'ACCEPTED')}
                              >
                                <Check size={14} color="var(--success)" />
                              </button>
                              <button
                                className="btn btn-sm btn-secondary"
                                title="Reject Candidate"
                                onClick={() => updateApplicationStatus(app.id, 'REJECTED')}
                              >
                                <X size={14} color="var(--danger)" />
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Finalized
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post New Job Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Post a New Job Opportunity</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCreateModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateJob}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Senior Full Stack Engineer"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company</label>
                <select
                  className="form-select"
                  value={formData.companyId}
                  onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
                  required
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <select
                    className="form-select"
                    value={formData.jobType}
                    onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                  >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="REMOTE">Remote</option>
                    <option value="INTERNSHIP">Internship</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. San Francisco, CA / Remote"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Salary Min ($)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="80000"
                    value={formData.salaryMin}
                    onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary Max ($)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="120000"
                    value={formData.salaryMax}
                    onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills (Comma separated)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Java, Spring Boot, React, Docker, MySQL"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  required
                  placeholder="Overview of the role and responsibilities..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Requirements</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  placeholder="Key qualifications, years of experience..."
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Company Modal */}
      {showCompanyModal && (
        <div className="modal-overlay" onClick={() => setShowCompanyModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {companies.length > 0 ? 'Edit Company Profile' : 'Register Your Company'}
              </h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCompanyModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCompany}>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="Acme Corp"
                  value={companyData.name}
                  onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Website</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://acme.com"
                  value={companyData.website}
                  onChange={(e) => setCompanyData({ ...companyData, website: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location / HQ</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="New York, NY"
                  value={companyData.location}
                  onChange={(e) => setCompanyData({ ...companyData, location: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  placeholder="About the company..."
                  value={companyData.description}
                  onChange={(e) => setCompanyData({ ...companyData, description: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCompanyModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {companies.length > 0 ? 'Update Company' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
