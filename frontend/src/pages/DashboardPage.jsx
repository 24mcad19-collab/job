import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Clock, FileText, AlertCircle, Edit, Trash2, ChevronRight, User } from 'lucide-react';

const DashboardPage = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [seekerApps, setSeekerApps] = useState([]);
  const [seekerLoading, setSeekerLoading] = useState(true);

  const [employerJobs, setEmployerJobs] = useState([]);
  const [employerLoading, setEmployerLoading] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedJobTitle, setSelectedJobTitle] = useState('');
  const [jobApplications, setJobApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role === 'seeker') {
      fetchSeekerApplications();
    } else if (user.role === 'employer') {
      fetchEmployerJobs();
    }
  }, [user]);

  const fetchSeekerApplications = async () => {
    setSeekerLoading(true);
    try {
      const response = await fetch(`${API_URL}/applications/my-applications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSeekerApps(data);
      }
    } catch (error) {
      console.error('Error fetching seeker applications:', error);
    } finally {
      setSeekerLoading(false);
    }
  };

  const fetchEmployerJobs = async () => {
    setEmployerLoading(true);
    try {
      const response = await fetch(`${API_URL}/jobs/my-listings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setEmployerJobs(data);
      }
    } catch (error) {
      console.error('Error fetching employer jobs:', error);
    } finally {
      setEmployerLoading(false);
    }
  };

  const fetchJobApplications = async (jobId, jobTitle) => {
    setSelectedJobId(jobId);
    setSelectedJobTitle(jobTitle);
    setAppsLoading(true);
    try {
      const response = await fetch(`${API_URL}/applications/job/${jobId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setJobApplications(data);
      }
    } catch (error) {
      console.error('Error fetching applications for job:', error);
    } finally {
      setAppsLoading(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/applications/${appId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        setJobApplications(prevApps => 
          prevApps.map(app => app._id === appId ? { ...app, status: newStatus } : app)
        );
      } else {
        const err = await response.json();
        alert(err.message || 'Failed to update status');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job listing? All candidates applied will lose their tracking.')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/jobs/${jobId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setEmployerJobs(prevJobs => prevJobs.filter(j => j._id !== jobId));
        if (selectedJobId === jobId) {
          setSelectedJobId(null);
          setJobApplications([]);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted': return <span className="badge badge-success">Accepted</span>;
      case 'Rejected': return <span className="badge badge-danger">Rejected</span>;
      case 'Shortlisted': return <span className="badge badge-primary">Shortlisted</span>;
      case 'Reviewed': return <span className="badge badge-warning">Reviewed</span>;
      default: return <span className="badge badge-secondary">Pending</span>;
    }
  };

  if (!user) return null;

  return (
    <div className="main-content animate-fade-in">
      <div style={styles.header}>
        <h1>{user.role === 'employer' ? 'Employer' : 'Candidate'} <span style={{ color: 'var(--color-primary)' }}>Dashboard</span></h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {user.role === 'employer' 
            ? 'Manage your posted job listings and review applicants.' 
            : 'Track the status of your submitted applications.'}
        </p>
      </div>

      {user.role === 'seeker' ? (
        <div>
          {seekerLoading ? (
            <div style={styles.loadingWrapper}><div className="spinner-glow" style={styles.spinner}></div></div>
          ) : seekerApps.length === 0 ? (
            <div className="glass-card" style={styles.emptyWrapper}>
              <Clock size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
              <h3>No Applications Yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>You haven't applied to any jobs yet. Start exploring listings on the home page!</p>
              <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Search Jobs</Link>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: 0 }}>
              <div style={styles.tableHeader}>
                <h3 style={{ margin: '1.25rem 1.5rem' }}>My Applications ({seekerApps.length})</h3>
              </div>
              <div style={styles.tableResponsive}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableRowHeader}>
                      <th style={styles.th}>Job Title</th>
                      <th style={styles.th}>Company</th>
                      <th style={styles.th}>Location</th>
                      <th style={styles.th}>Applied Date</th>
                      <th style={styles.th}>Resume Used</th>
                      <th style={styles.th}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {seekerApps.map((app) => (
                      <tr key={app._id} style={styles.tableRow}>
                        <td style={styles.td}>
                          <Link to={`/jobs/${app.job?._id}`} style={styles.tableJobLink}>{app.job?.title || 'Unknown Job'}</Link>
                        </td>
                        <td style={styles.td}>{app.job?.employer?.employerProfile?.companyName || 'Confidential Employer'}</td>
                        <td style={styles.td}>{app.job?.location}</td>
                        <td style={styles.td}>{new Date(app.createdAt).toLocaleDateString()}</td>
                        <td style={styles.td}>
                          <a href={`http://localhost:5000${app.resumeUrl}`} target="_blank" rel="noreferrer" style={styles.tableResumeLink}>
                            <FileText size={14} /> View Resume
                          </a>
                        </td>
                        <td style={styles.td}>{getStatusBadge(app.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={styles.employerLayout}>
          <div className="glass-card" style={styles.leftPanel}>
            <div style={styles.panelHeader}>
              <h3>Your Listings ({employerJobs.length})</h3>
              <Link to="/jobs/create" className="btn btn-primary btn-sm">Post New</Link>
            </div>

            {employerLoading ? (
              <div style={styles.loadingWrapper}><div className="spinner-glow" style={styles.spinner}></div></div>
            ) : employerJobs.length === 0 ? (
              <div style={styles.emptyPanelInner}>
                <AlertCircle size={32} color="var(--text-muted)" />
                <p>No job listings posted yet.</p>
              </div>
            ) : (
              <div style={styles.listingsList}>
                {employerJobs.map((job) => (
                  <div 
                    key={job._id} 
                    style={{ 
                      ...styles.listingItem, 
                      ...(selectedJobId === job._id ? styles.listingItemActive : {}) 
                    }}
                    onClick={() => fetchJobApplications(job._id, job.title)}
                  >
                    <div style={styles.listingItemInfo}>
                      <h4 style={styles.listingTitle}>{job.title}</h4>
                      <p style={styles.listingSub}>{job.category} • {job.location}</p>
                      <p style={styles.listingDate}>Posted {new Date(job.createdAt).toLocaleDateString()}</p>
                    </div>
                    
                    <div style={styles.listingItemActions} onClick={(e) => e.stopPropagation()}>
                      <Link to={`/jobs/edit/${job._id}`} className="btn btn-secondary btn-sm" style={{ padding: '0.35rem 0.65rem' }}>
                        <Edit size={14} />
                      </Link>
                      <button onClick={() => handleDeleteJob(job._id)} className="btn btn-danger btn-sm" style={{ padding: '0.35rem 0.65rem' }}>
                        <Trash2 size={14} />
                      </button>
                      <ChevronRight size={18} color="var(--text-muted)" style={{ marginLeft: '0.25rem' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card" style={styles.rightPanel}>
            {!selectedJobId ? (
              <div style={styles.emptyRightPanel}>
                <User size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                <h3>Select a Job Listing</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Click on one of your active job listings on the left to review applicants and manage status updates.</p>
              </div>
            ) : (
              <div>
                <div style={styles.rightPanelHeader}>
                  <h3>Applicants for <span style={{ color: 'var(--color-primary)' }}>{selectedJobTitle}</span></h3>
                </div>

                {appsLoading ? (
                  <div style={styles.loadingWrapper}><div className="spinner-glow" style={styles.spinner}></div></div>
                ) : jobApplications.length === 0 ? (
                  <div style={styles.emptyAppsInner}>
                    <Clock size={36} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                    <h4>No Applicants Yet</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No candidates have applied for this listing so far.</p>
                  </div>
                ) : (
                  <div style={styles.applicantsList}>
                    {jobApplications.map((app) => (
                      <div key={app._id} style={styles.applicantCard}>
                        <div style={styles.applicantHeader}>
                          <div>
                            <h4 style={styles.applicantName}>{app.applicant?.name || 'Applicant'}</h4>
                            <p style={styles.applicantEmail}>{app.applicant?.email}</p>
                          </div>
                          
                          <div style={styles.statusManager}>
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Manage Status:</label>
                            <select 
                              className="form-control form-select btn-sm"
                              value={app.status}
                              onChange={(e) => handleUpdateStatus(app._id, e.target.value)}
                              style={{ width: '135px', padding: '0.25rem 0.5rem', height: 'auto', background: 'rgba(0,0,0,0.2)' }}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Reviewed">Reviewed</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Accepted">Accepted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>
                        </div>

                        {app.coverLetter && (
                          <div style={styles.detailSec}>
                            <p style={styles.detailLabel}>Cover Letter:</p>
                            <p style={styles.detailBody}>{app.coverLetter}</p>
                          </div>
                        )}

                        {app.applicant?.seekerProfile && (
                          <div style={styles.applicantMetaGrid}>
                            <div>
                              <p style={styles.detailLabel}>Phone:</p>
                              <p style={styles.detailText}>{app.applicant.seekerProfile.contactPhone || 'N/A'}</p>
                            </div>
                            <div>
                              <p style={styles.detailLabel}>Education:</p>
                              <p style={styles.detailText}>{app.applicant.seekerProfile.education || 'N/A'}</p>
                            </div>
                            <div>
                              <p style={styles.detailLabel}>Skills:</p>
                              <div style={styles.skillsWrapper}>
                                {app.applicant.seekerProfile.skills && app.applicant.seekerProfile.skills.map((s, idx) => (
                                  <span key={idx} className="badge badge-primary">{s}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        <div style={styles.applicantActions}>
                          <a 
                            href={`http://localhost:5000${app.resumeUrl}`} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="btn btn-secondary btn-sm"
                            style={{ gap: '0.35rem' }}
                          >
                            <FileText size={14} /> Open Resume Document
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2.5rem'
  },
  loadingWrapper: {
    display: 'flex',
    justifyContent: 'center',
    padding: '3rem 0'
  },
  spinner: {
    width: '35px',
    height: '35px',
    border: '3px solid rgba(139, 92, 246, 0.1)',
    borderTop: '3px solid var(--color-primary)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  emptyWrapper: {
    textAlign: 'center',
    padding: '4rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  tableHeader: {
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'rgba(255,255,255,0.01)'
  },
  tableResponsive: {
    width: '100%',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  tableRowHeader: {
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'rgba(0, 0, 0, 0.2)'
  },
  th: {
    padding: '1rem 1.5rem',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  tableRow: {
    borderBottom: '1px solid var(--border-color)',
    transition: 'background var(--transition-fast)'
  },
  td: {
    padding: '1.25rem 1.5rem',
    fontSize: '0.9rem'
  },
  tableJobLink: {
    fontWeight: '700',
    color: '#ffffff',
    textDecoration: 'none'
  },
  tableResumeLink: {
    color: 'var(--color-primary)',
    fontWeight: '600',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  employerLayout: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2rem'
  },
  leftPanel: {
    flex: '1 1 350px',
    padding: '1.5rem',
    maxHeight: '75vh',
    overflowY: 'auto'
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.75rem'
  },
  emptyPanelInner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '3rem 0',
    color: 'var(--text-muted)'
  },
  listingsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  listingItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.25rem',
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)'
  },
  listingItemActive: {
    borderColor: 'var(--color-primary)',
    background: 'rgba(139, 92, 246, 0.05)'
  },
  listingItemInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem'
  },
  listingTitle: {
    fontSize: '0.95rem',
    fontWeight: '700'
  },
  listingSub: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)'
  },
  listingDate: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  listingItemActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  rightPanel: {
    flex: '2 1 500px',
    padding: '2rem'
  },
  rightPanelHeader: {
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1rem',
    marginBottom: '1.5rem'
  },
  emptyRightPanel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '4rem 1.5rem',
    textAlign: 'center'
  },
  emptyAppsInner: {
    textAlign: 'center',
    padding: '3rem 0'
  },
  applicantsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  applicantCard: {
    border: '1px solid var(--border-color)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '12px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  applicantHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.75rem',
    flexWrap: 'wrap'
  },
  applicantName: {
    fontSize: '1.1rem',
    fontWeight: '700'
  },
  applicantEmail: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)'
  },
  statusManager: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '0.25rem'
  },
  detailSec: {
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: '8px',
    padding: '1rem'
  },
  detailLabel: {
    fontSize: '0.75rem',
    fontWeight: '700',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    marginBottom: '0.25rem'
  },
  detailBody: {
    fontSize: '0.875rem',
    color: 'var(--text-primary)',
    lineHeight: '1.5'
  },
  applicantMetaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem'
  },
  detailText: {
    fontSize: '0.85rem'
  },
  skillsWrapper: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.4rem',
    marginTop: '0.25rem'
  },
  applicantActions: {
    display: 'flex',
    marginTop: '0.5rem'
  }
};

export default DashboardPage;
