import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Briefcase, DollarSign, Calendar, FileText, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [coverLetter, setCoverLetter] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [appStatus, setAppStatus] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const API_URL = 'http://localhost:5000/api';

  const fetchJobDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/jobs/${id}`);
      if (response.ok) {
        const data = await response.json();
        setJob(data);
      } else {
        setError('Job listing not found');
      }
    } catch (err) {
      setError('Could not connect to database');
    } finally {
      setLoading(false);
    }
  };

  const checkIfApplied = async () => {
    try {
      const response = await fetch(`${API_URL}/applications/my-applications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const myApps = await response.json();
        const found = myApps.find(app => app.job?._id === id);
        if (found) {
          setAlreadyApplied(true);
          setAppStatus(found.status);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  useEffect(() => {
    if (user && user.role === 'seeker') {
      checkIfApplied();
    }
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'seeker') return;

    if (!user.seekerProfile || !user.seekerProfile.resumeUrl) {
      setError('You must upload your resume in the Profile page before applying.');
      return;
    }

    setSubmitLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ jobId: id, coverLetter })
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMsg('Your application was submitted successfully!');
        setAlreadyApplied(true);
        setAppStatus('Pending');
      } else {
        setError(data.message || 'Failed to submit application');
      }
    } catch (err) {
      setError('Could not submit application');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="main-content animate-fade-in" style={styles.loadingWrapper}>
        <div className="spinner-glow" style={styles.spinner}></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading job details...</p>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="main-content animate-fade-in" style={styles.errorWrapper}>
        <AlertCircle size={40} color="var(--color-danger)" />
        <h3>Job Listing Error</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{error}</p>
        <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
          Back to Listings
        </button>
      </div>
    );
  }

  return (
    <div className="main-content animate-fade-in">
      <Link to="/" style={styles.backLink}>
        <ArrowLeft size={16} /> Back to Job Search
      </Link>

      <div style={styles.grid}>
        <div className="glass-card" style={styles.detailsCard}>
          <div style={styles.headerSec}>
            <div style={styles.headerLeft}>
              <span className="badge badge-primary">{job.category}</span>
              <h1 style={styles.jobTitle}>{job.title}</h1>
              <p style={styles.companyName}>
                {job.employer?.employerProfile?.companyName || 'Confidential Employer'}
              </p>
            </div>
            <span className="badge badge-success" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
              {job.jobType}
            </span>
          </div>

          <div style={styles.metadataGrid}>
            <div style={styles.metaItem}>
              <MapPin size={18} color="var(--text-muted)" />
              <div>
                <p style={styles.metaLabel}>Location</p>
                <p style={styles.metaValue}>{job.location}</p>
              </div>
            </div>
            {job.salaryRange && (
              <div style={styles.metaItem}>
                <DollarSign size={18} color="var(--text-muted)" />
                <div>
                  <p style={styles.metaLabel}>Offered Salary</p>
                  <p style={styles.metaValue}>{job.salaryRange}</p>
                </div>
              </div>
            )}
            <div style={styles.metaItem}>
              <Calendar size={18} color="var(--text-muted)" />
              <div>
                <p style={styles.metaLabel}>Posted Date</p>
                <p style={styles.metaValue}>{new Date(job.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div style={styles.section}>
            <h3 style={styles.sectionHeading}>Job Description</h3>
            <p style={styles.descriptionText}>{job.description}</p>
          </div>

          {job.requirements && job.requirements.length > 0 && (
            <div style={styles.section}>
              <h3 style={styles.sectionHeading}>Qualifications & Requirements</h3>
              <ul style={styles.list}>
                {job.requirements.map((req, idx) => (
                  <li key={idx} style={styles.listItem}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {job.responsibilities && job.responsibilities.length > 0 && (
            <div style={styles.section}>
              <h3 style={styles.sectionHeading}>Responsibilities</h3>
              <ul style={styles.list}>
                {job.responsibilities.map((resp, idx) => (
                  <li key={idx} style={styles.listItem}>{resp}</li>
                ))}
              </ul>
            </div>
          )}

          {job.employer?.employerProfile && (
            <div className="glass-card" style={styles.companyBioCard}>
              <h4 style={{ fontWeight: '700', marginBottom: '0.5rem' }}>
                About {job.employer.employerProfile.companyName || 'the Employer'}
              </h4>
              {job.employer.employerProfile.companyBio && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {job.employer.employerProfile.companyBio}
                </p>
              )}
              {job.employer.employerProfile.companyWebsite && (
                <a 
                  href={job.employer.employerProfile.companyWebsite} 
                  target="_blank" 
                  rel="noreferrer" 
                  style={styles.websiteLink}
                >
                  Visit Website
                </a>
              )}
            </div>
          )}
        </div>

        <div className="glass-card" style={styles.applyCard}>
          <h3 style={styles.applyHeading}>Job Application</h3>
          
          {successMsg && (
            <div className="badge badge-success" style={styles.messageBadge}>
              <CheckCircle size={18} />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="badge badge-danger" style={styles.messageBadge}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {!user ? (
            <div style={styles.guestWrapper}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                You must login or create a Job Seeker account to apply for this job listing.
              </p>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Sign In to Apply
              </Link>
            </div>
          ) : user.role === 'employer' ? (
            <div style={styles.infoWrapper}>
              <AlertCircle size={24} color="var(--text-muted)" />
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                You are logged in as an <strong>Employer</strong>. Only job seekers can submit applications.
              </p>
            </div>
          ) : alreadyApplied ? (
            <div style={styles.appliedWrapper}>
              <CheckCircle size={40} color="var(--color-success)" style={{ marginBottom: '1rem' }} />
              <h4>Application Submitted</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.5rem 0 1.25rem' }}>
                You applied for this job listing on this portal.
              </p>
              <div style={styles.statusBox}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status:</span>
                {getStatusBadge(appStatus)}
              </div>
              <Link to="/dashboard" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}>
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleApply}>
              {user.seekerProfile && user.seekerProfile.resumeUrl ? (
                <div style={styles.attachedResumeBox}>
                  <FileText size={18} color="var(--color-primary)" />
                  <div style={{ flexGrow: 1 }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: '700' }}>Attached Resume</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.seekerProfile.resumeName || 'my_resume.pdf'}</p>
                  </div>
                  <Link to="/profile" style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: '700' }}>Change</Link>
                </div>
              ) : (
                <div style={styles.noResumeBox}>
                  <AlertCircle size={20} color="var(--color-warning)" />
                  <div style={{ flexGrow: 1 }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-warning)' }}>No Resume Found</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>You must upload a resume before you can apply.</p>
                  </div>
                  <Link to="/profile" className="btn btn-outline btn-sm" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Upload</Link>
                </div>
              )}

              <div className="form-group" style={{ marginTop: '1.25rem' }}>
                <label className="form-label">Cover Letter (Optional)</label>
                <textarea 
                  className="form-control" 
                  rows="6" 
                  placeholder="Explain why you are the perfect fit for this job position..." 
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={submitLoading || !user.seekerProfile?.resumeUrl}
              >
                {submitLoading ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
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

const styles = {
  loadingWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6rem'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid rgba(139, 92, 246, 0.1)',
    borderTop: '3px solid var(--color-primary)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  errorWrapper: {
    textAlign: 'center',
    padding: '4rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    fontSize: '0.9rem',
    marginBottom: '2rem',
    textDecoration: 'none'
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2rem',
    alignItems: 'start'
  },
  detailsCard: {
    flex: '2 1 550px',
    padding: '2.5rem'
  },
  headerSec: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1.5rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap'
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column'
  },
  jobTitle: {
    fontSize: '1.85rem',
    fontWeight: '800',
    marginTop: '0.5rem',
    marginBottom: '0.25rem'
  },
  companyName: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: 'var(--color-primary)'
  },
  metadataGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: '12px',
    padding: '1.25rem'
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem'
  },
  metaLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    fontWeight: '600'
  },
  metaValue: {
    fontSize: '0.875rem',
    fontWeight: '700'
  },
  section: {
    marginBottom: '2rem'
  },
  sectionHeading: {
    fontSize: '1.15rem',
    fontWeight: '700',
    marginBottom: '0.85rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.5rem'
  },
  descriptionText: {
    color: 'var(--text-secondary)',
    fontSize: '0.95rem',
    lineHeight: '1.7',
    whiteSpace: 'pre-wrap'
  },
  list: {
    paddingLeft: '1.25rem'
  },
  listItem: {
    color: 'var(--text-secondary)',
    fontSize: '0.925rem',
    lineHeight: '1.6',
    marginBottom: '0.5rem'
  },
  companyBioCard: {
    marginTop: '2.5rem',
    padding: '1.5rem',
    border: '1px solid var(--border-color)',
    backgroundColor: 'rgba(255, 255, 255, 0.01)'
  },
  websiteLink: {
    display: 'inline-block',
    marginTop: '0.75rem',
    color: 'var(--color-primary)',
    fontWeight: '600',
    fontSize: '0.85rem'
  },
  applyCard: {
    flex: '1 1 320px',
    padding: '2rem'
  },
  applyHeading: {
    fontSize: '1.25rem',
    fontWeight: '700',
    marginBottom: '1.25rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.75rem'
  },
  messageBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    marginBottom: '1.25rem',
    fontSize: '0.85rem'
  },
  guestWrapper: {
    textAlign: 'center',
    padding: '1rem 0'
  },
  infoWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '0.75rem',
    padding: '1.5rem 1rem',
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderRadius: '10px',
    border: '1px solid var(--border-color)'
  },
  appliedWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '1.5rem 0'
  },
  statusBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    width: '100%',
    padding: '0.75rem',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: '8px'
  },
  attachedResumeBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.85rem 1rem',
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    border: '1px solid rgba(139, 92, 246, 0.2)',
    borderRadius: '10px'
  },
  noResumeBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.85rem 1rem',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    border: '1px solid rgba(245, 158, 11, 0.2)',
    borderRadius: '10px'
  }
};

export default JobDetailPage;
