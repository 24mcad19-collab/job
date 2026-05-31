import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';

const CreateJob = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [location, setLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [category, setCategory] = useState('IT / Software');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  const fetchJobDetails = async () => {
    setFetching(true);
    try {
      const response = await fetch(`${API_URL}/jobs/${id}`);
      if (response.ok) {
        const job = await response.json();
        
        if (job.employer?._id !== user._id) {
          setError('You are not authorized to edit this job listing');
          setTimeout(() => navigate('/dashboard'), 2000);
          return;
        }

        setTitle(job.title || '');
        setDescription(job.description || '');
        setRequirements(job.requirements ? job.requirements.join(', ') : '');
        setResponsibilities(job.responsibilities ? job.responsibilities.join(', ') : '');
        setLocation(job.location || '');
        setSalaryRange(job.salaryRange || '');
        setJobType(job.jobType || 'Full-time');
        setCategory(job.category || 'IT / Software');
      } else {
        setError('Failed to fetch job details');
      }
    } catch (err) {
      setError('Could not connect to server');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'employer') {
      navigate('/login');
      return;
    }

    if (isEditMode) {
      fetchJobDetails();
    }
  }, [id, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title || !description || !location || !category) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    const reqArray = requirements.split(',').map(r => r.trim()).filter(Boolean);
    const respArray = responsibilities.split(',').map(r => r.trim()).filter(Boolean);

    const jobData = {
      title,
      description,
      requirements: reqArray,
      responsibilities: respArray,
      location,
      salaryRange,
      jobType,
      category
    };

    try {
      const url = isEditMode ? `${API_URL}/jobs/${id}` : `${API_URL}/jobs`;
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(jobData)
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess(isEditMode ? 'Job listing updated successfully!' : 'Job listing created successfully!');
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        setError(data.message || 'Failed to submit job listing');
      }
    } catch (err) {
      setError('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="main-content animate-fade-in" style={styles.loadingWrapper}>
        <div className="spinner-glow" style={styles.spinner}></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading job details...</p>
      </div>
    );
  }

  return (
    <div className="main-content animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Link to="/dashboard" style={styles.backLink}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      <div className="glass-card" style={styles.formCard}>
        <div style={styles.header}>
          <Briefcase size={28} color="var(--color-primary)" />
          <h2>{isEditMode ? 'Edit Job Listing' : 'Post a New Job'}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {isEditMode 
              ? 'Update details for your active job post.' 
              : 'Fill in the information below to attract potential candidates.'}
          </p>
        </div>

        {error && (
          <div className="badge badge-danger" style={styles.messageBadge}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="badge badge-success" style={styles.messageBadge}>
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={styles.row}>
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Job Title *</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Software Engineer II, Product Manager"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Job Category *</label>
              <select 
                className="form-control form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="IT / Software">IT / Software</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Design">Design</option>
                <option value="Education">Education</option>
                <option value="Engineering">Engineering</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={styles.row}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Job Location *</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. San Francisco, CA or Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Job Type *</label>
              <select 
                className="form-control form-select"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                required
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Salary Range</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. $80k - $100k / yr"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Job Description *</label>
            <textarea 
              className="form-control" 
              rows="8" 
              placeholder="Provide a detailed overview of the role, team environment, and project scope..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Skills & Qualifications (comma-separated)</label>
            <textarea 
              className="form-control" 
              rows="3" 
              placeholder="React.js, REST APIs, Git, Bachelor's degree, 3+ years experience"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            />
            <small style={styles.helpText}>Separate each qualification item with a comma.</small>
          </div>

          <div className="form-group">
            <label className="form-label">Core Responsibilities (comma-separated)</label>
            <textarea 
              className="form-control" 
              rows="3" 
              placeholder="Write clean code, Participate in code reviews, Collaborate with designers"
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
            />
            <small style={styles.helpText}>Separate each responsibility item with a comma.</small>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Submitting...' : (isEditMode ? 'Update Job Listing' : 'Publish Job Listing')}
          </button>
        </form>
      </div>
    </div>
  );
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
  formCard: {
    padding: '2.5rem'
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '2rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1.25rem'
  },
  row: {
    display: 'flex',
    gap: '1.25rem',
    flexWrap: 'wrap'
  },
  messageBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    fontSize: '0.85rem'
  },
  helpText: {
    color: 'var(--text-muted)',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
    display: 'block'
  }
};

export default CreateJob;
