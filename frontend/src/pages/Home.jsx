import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, DollarSign, ArrowRight } from 'lucide-react';

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [category, setCategory] = useState('');

  const API_URL = 'http://localhost:5000/api';

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (keyword) queryParams.append('keyword', keyword);
      if (location) queryParams.append('location', location);
      if (jobType) queryParams.append('jobType', jobType);
      if (category) queryParams.append('category', category);

      const response = await fetch(`${API_URL}/jobs?${queryParams.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setJobs(data);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleClearFilters = () => {
    setKeyword('');
    setLocation('');
    setJobType('');
    setCategory('');
    setTimeout(() => {
      const cleanFetch = async () => {
        setLoading(true);
        try {
          const response = await fetch(`${API_URL}/jobs`);
          if (response.ok) {
            const data = await response.json();
            setJobs(data);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      cleanFetch();
    }, 50);
  };

  return (
    <div className="main-content">
      {/* Hero section */}
      <div style={styles.hero} className="animate-fade-in">
        <h1 style={styles.heroTitle}>Discover Your <span style={styles.heroAccent}>Dream Career</span></h1>
        <p style={styles.heroSubtitle}>Explore thousands of job postings across tech, design, marketing, finance, and more.</p>
      </div>

      {/* Search and Filters Panel */}
      <form onSubmit={handleSearchSubmit} className="glass-card animate-fade-in" style={styles.searchPanel}>
        <div style={styles.searchGrid}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Keyword Search</label>
            <div style={styles.inputIconWrapper}>
              <Search size={18} style={styles.inputIcon} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Job title, keywords, skills..." 
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Location</label>
            <div style={styles.inputIconWrapper}>
              <MapPin size={18} style={styles.inputIcon} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="City, State, or Remote" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Job Type</label>
            <select 
              className="form-control form-select"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">All Job Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select 
              className="form-control form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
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

        <div style={styles.searchActions}>
          <button type="button" onClick={handleClearFilters} className="btn btn-secondary">
            Clear Filters
          </button>
          <button type="submit" className="btn btn-primary">
            Find Jobs
          </button>
        </div>
      </form>

      {/* Jobs Listing section */}
      <div style={styles.listingsSection} className="animate-fade-in">
        <div style={styles.listingsHeader}>
          <h2>Latest Openings ({jobs.length})</h2>
        </div>

        {loading ? (
          <div style={styles.loadingWrapper}>
            <div className="spinner-glow" style={styles.spinner}></div>
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Searching matching jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="glass-card" style={styles.emptyWrapper}>
            <Briefcase size={48} color="#6b7280" style={{ marginBottom: '1rem' }} />
            <h3>No Jobs Found</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>We couldn't find any job listings matching your filters. Try clearing your filters or tweaking your keywords.</p>
          </div>
        ) : (
          <div style={styles.jobsGrid}>
            {jobs.map((job) => (
              <div key={job._id} className="glass-card" style={styles.jobCard}>
                <div style={styles.cardHeader}>
                  <div style={styles.cardHeaderLeft}>
                    <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>{job.category}</span>
                    <h3 style={styles.jobTitle}>{job.title}</h3>
                    <p style={styles.companyName}>{job.employer?.employerProfile?.companyName || 'Confidential Employer'}</p>
                  </div>
                  <span className="badge badge-success">{job.jobType}</span>
                </div>

                <p style={styles.jobDesc}>
                  {job.description.length > 180 ? `${job.description.substring(0, 180)}...` : job.description}
                </p>

                <div style={styles.jobMetadata}>
                  <span style={styles.metadataItem}>
                    <MapPin size={15} color="var(--text-muted)" /> {job.location}
                  </span>
                  {job.salaryRange && (
                    <span style={styles.metadataItem}>
                      <DollarSign size={15} color="var(--text-muted)" /> {job.salaryRange}
                    </span>
                  )}
                </div>

                <div style={styles.cardFooter}>
                  <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                    View Details <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  hero: {
    textAlign: 'center',
    margin: '3rem auto 4.5rem',
    maxWidth: '800px'
  },
  heroTitle: {
    fontSize: '3.25rem',
    fontWeight: '800',
    marginBottom: '1rem',
    background: 'linear-gradient(135deg, #ffffff 30%, #a78bfa 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  heroAccent: {
    background: 'linear-gradient(135deg, #8b5cf6 0%, #10b981 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textShadow: '0 0 30px rgba(139, 92, 246, 0.15)'
  },
  heroSubtitle: {
    color: 'var(--text-secondary)',
    fontSize: '1.125rem',
    lineHeight: '1.6'
  },
  searchPanel: {
    marginBottom: '3rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    padding: '2rem'
  },
  searchGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.25rem'
  },
  inputIconWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '0.85rem',
    color: 'var(--text-muted)'
  },
  searchActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1.25rem'
  },
  listingsSection: {
    marginBottom: '3rem'
  },
  listingsHeader: {
    marginBottom: '1.5rem'
  },
  loadingWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 0'
  },
  spinner: {
    width: '40px',
    height: '40px',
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
  jobsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '1.5rem'
  },
  jobCard: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '1.75rem',
    justifyContent: 'space-between'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    marginBottom: '1rem'
  },
  cardHeaderLeft: {
    display: 'flex',
    flexDirection: 'column'
  },
  jobTitle: {
    fontSize: '1.15rem',
    fontWeight: '700',
    marginBottom: '0.25rem'
  },
  companyName: {
    color: 'var(--color-primary)',
    fontWeight: '600',
    fontSize: '0.9rem'
  },
  jobDesc: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    lineHeight: '1.6',
    marginBottom: '1.5rem',
    flexGrow: 1
  },
  jobMetadata: {
    display: 'flex',
    gap: '1.25rem',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1rem',
    marginBottom: '1.25rem'
  },
  metadataItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)'
  },
  cardFooter: {
    display: 'flex'
  }
};

if (typeof document !== 'undefined') {
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleTag);
}

export default Home;
