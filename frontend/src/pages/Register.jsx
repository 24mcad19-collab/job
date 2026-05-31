import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, AlertCircle, Briefcase, GraduationCap } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('seeker');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, role);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. User may already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.authContainer} className="animate-fade-in">
      <div className="glass-card" style={styles.authCard}>
        <div style={styles.header}>
          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Sign up to search jobs or hire applicants</p>
        </div>

        {error && (
          <div className="badge badge-danger" style={styles.errorBadge}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" style={{ textAlign: 'center', display: 'block' }}>I want to sign up as a:</label>
            <div style={styles.roleSelectionWrapper}>
              <button 
                type="button"
                onClick={() => setRole('seeker')}
                style={{ 
                  ...styles.roleBtn, 
                  ...(role === 'seeker' ? styles.roleBtnActiveSeeker : {}) 
                }}
              >
                <GraduationCap size={20} />
                <span>Job Seeker</span>
              </button>
              <button 
                type="button"
                onClick={() => setRole('employer')}
                style={{ 
                  ...styles.roleBtn, 
                  ...(role === 'employer' ? styles.roleBtnActiveEmployer : {}) 
                }}
              >
                <Briefcase size={20} />
                <span>Employer</span>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={styles.inputWrapper}>
              <User size={18} style={styles.inputIcon} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="John Doe" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />
              <input 
                type="email" 
                className="form-control" 
                placeholder="john@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input 
                type="password" 
                className="form-control" 
                placeholder="At least 6 characters" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input 
                type="password" 
                className="form-control" 
                placeholder="Repeat password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            Already have an account? <Link to="/login" style={styles.footerLink}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  authContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '85vh',
    padding: '1.5rem'
  },
  authCard: {
    maxWidth: '480px',
    width: '100%',
    padding: '2.5rem'
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '800',
    marginBottom: '0.5rem'
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem'
  },
  errorBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    fontSize: '0.85rem'
  },
  roleSelectionWrapper: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem'
  },
  roleBtn: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.85rem',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    background: 'rgba(17, 24, 39, 0.5)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    gap: '0.35rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    transition: 'all var(--transition-fast)'
  },
  roleBtnActiveSeeker: {
    borderColor: 'var(--color-primary)',
    background: 'rgba(139, 92, 246, 0.15)',
    color: '#ffffff',
    boxShadow: '0 0 15px rgba(139, 92, 246, 0.1)'
  },
  roleBtnActiveEmployer: {
    borderColor: 'var(--color-success)',
    background: 'rgba(16, 185, 129, 0.15)',
    color: '#ffffff',
    boxShadow: '0 0 15px rgba(16, 185, 129, 0.1)'
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '0.85rem',
    color: 'var(--text-muted)'
  },
  footer: {
    marginTop: '2rem',
    textAlign: 'center',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '1.25rem'
  },
  footerText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)'
  },
  footerLink: {
    color: 'var(--color-primary)',
    fontWeight: '600'
  }
};

export default Register;
