import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, FileText, CheckCircle, AlertCircle, Upload, HelpCircle, Briefcase, Globe, MapPin, Phone } from 'lucide-react';

const ProfilePage = () => {
  const { user, updateProfile, uploadResume } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user]);

  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [education, setEducation] = useState('');
  const [bio, setBio] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyBio, setCompanyBio] = useState('');
  const [companyLocation, setCompanyLocation] = useState('');

  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === 'seeker' && user.seekerProfile) {
        setSkills(user.seekerProfile.skills ? user.seekerProfile.skills.join(', ') : '');
        setExperience(user.seekerProfile.experience || '');
        setEducation(user.seekerProfile.education || '');
        setBio(user.seekerProfile.bio || '');
        setContactPhone(user.seekerProfile.contactPhone || '');
      } else if (user.role === 'employer' && user.employerProfile) {
        setCompanyName(user.employerProfile.companyName || '');
        setCompanyWebsite(user.employerProfile.companyWebsite || '');
        setCompanyBio(user.employerProfile.companyBio || '');
        setCompanyLocation(user.employerProfile.companyLocation || '');
        setContactPhone(user.employerProfile.contactPhone || '');
      }
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg({ type: '', text: '' });

    try {
      let data = {};
      if (user.role === 'seeker') {
        data = { skills, experience, education, bio, contactPhone };
      } else {
        data = { companyName, companyWebsite, companyBio, companyLocation, contactPhone };
      }
      await updateProfile(data);
      setStatusMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setStatusMsg({ type: 'error', text: 'Resume file size exceeds 5MB limit' });
      return;
    }

    setUploading(true);
    setStatusMsg({ type: '', text: '' });

    const formData = new FormData();
    formData.append('resume', file);

    try {
      await uploadResume(formData);
      setStatusMsg({ type: 'success', text: 'Resume uploaded and processed successfully!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to upload resume file.' });
    } finally {
      setUploading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="main-content animate-fade-in">
      <div style={styles.header}>
        <h1>Manage Your <span style={{ color: 'var(--color-primary)' }}>Profile</span></h1>
        <p style={{ color: 'var(--text-secondary)' }}>Keep your credentials up to date to get the best matches</p>
      </div>

      {statusMsg.text && (
        <div 
          className={`badge ${statusMsg.type === 'success' ? 'badge-success' : 'badge-danger'}`} 
          style={styles.notification}
        >
          {statusMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div style={styles.grid}>
        <div className="glass-card" style={styles.formCard}>
          <h2 style={styles.sectionTitle}>
            <User size={20} color="var(--color-primary)" /> Basic Information
          </h2>
          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-control" value={user.name} disabled style={styles.disabledInput} />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={user.email} disabled style={styles.disabledInput} />
            </div>

            {user.role === 'seeker' ? (
              <>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <div style={styles.inputWrapper}>
                    <Phone size={16} style={styles.inputIcon} />
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="+1 (555) 000-0000" 
                      value={contactPhone} 
                      onChange={(e) => setContactPhone(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Skills (comma-separated)</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="React, Node.js, Python, Project Management" 
                    value={skills} 
                    onChange={(e) => setSkills(e.target.value)}
                  />
                  <small style={styles.helpText}>Separate skills with commas (e.g. JavaScript, CSS, Java)</small>
                </div>

                <div className="form-group">
                  <label className="form-label">Experience Summary</label>
                  <textarea 
                    className="form-control" 
                    rows="3" 
                    placeholder="Describe your career history, job titles, and achievements..." 
                    value={experience} 
                    onChange={(e) => setExperience(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Education / Degrees</label>
                  <textarea 
                    className="form-control" 
                    rows="2" 
                    placeholder="B.S. in Computer Science - State University (2020)" 
                    value={education} 
                    onChange={(e) => setEducation(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Short Bio</label>
                  <textarea 
                    className="form-control" 
                    rows="3" 
                    placeholder="Tell potential employers a bit about yourself..." 
                    value={bio} 
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <div style={styles.inputWrapper}>
                    <Briefcase size={16} style={styles.inputIcon} />
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Acme Corporation" 
                      value={companyName} 
                      onChange={(e) => setCompanyName(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Company Website</label>
                  <div style={styles.inputWrapper}>
                    <Globe size={16} style={styles.inputIcon} />
                    <input 
                      type="url" 
                      className="form-control" 
                      placeholder="https://acme.org" 
                      value={companyWebsite} 
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Location / Headquarters</label>
                  <div style={styles.inputWrapper}>
                    <MapPin size={16} style={styles.inputIcon} />
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="New York, NY or Remote" 
                      value={companyLocation} 
                      onChange={(e) => setCompanyLocation(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <div style={styles.inputWrapper}>
                    <Phone size={16} style={styles.inputIcon} />
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="+1 (555) 000-0000" 
                      value={contactPhone} 
                      onChange={(e) => setContactPhone(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Company Description / Bio</label>
                  <textarea 
                    className="form-control" 
                    rows="5" 
                    placeholder="Introduce your company, work culture, missions and products..." 
                    value={companyBio} 
                    onChange={(e) => setCompanyBio(e.target.value)}
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {user.role === 'seeker' && (
          <div className="glass-card" style={styles.sidebarCard}>
            <h2 style={styles.sectionTitle}>
              <FileText size={20} color="var(--color-primary)" /> Resume Documents
            </h2>

            {user.seekerProfile?.resumeUrl ? (
              <div style={styles.resumeInfoWrapper}>
                <CheckCircle size={32} color="var(--color-success)" style={{ marginBottom: '0.5rem' }} />
                <h4 style={{ fontWeight: '700' }}>Resume Uploaded</h4>
                <p style={styles.resumeName}>{user.seekerProfile.resumeName || 'my_resume.pdf'}</p>
                <a 
                  href={`http://localhost:5000${user.seekerProfile.resumeUrl}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}
                >
                  View Current Document
                </a>
              </div>
            ) : (
              <div style={styles.resumeInfoWrapper}>
                <HelpCircle size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                <h4 style={{ fontWeight: '700', color: 'var(--text-secondary)' }}>No Resume Found</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Upload your resume to start applying for jobs.</p>
              </div>
            )}

            <div style={styles.uploadBox}>
              <Upload size={24} color="var(--color-primary)" />
              <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>Upload New Resume</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supports PDF, DOC, DOCX up to 5MB</p>
              
              <label htmlFor="resume-file-input" className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem', cursor: 'pointer' }}>
                Select File
              </label>
              <input 
                id="resume-file-input" 
                type="file" 
                accept=".pdf,.doc,.docx" 
                onChange={handleResumeUpload} 
                style={{ display: 'none' }} 
                disabled={uploading}
              />
            </div>
            {uploading && <p style={{ fontSize: '0.85rem', textAlign: 'center', color: 'var(--color-primary)', marginTop: '0.5rem' }}>Uploading resume...</p>}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2.5rem'
  },
  notification: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.25rem',
    borderRadius: '8px',
    marginBottom: '2rem',
    width: '100%',
    fontSize: '0.9rem'
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2rem',
    alignItems: 'start'
  },
  formCard: {
    flex: '2 1 500px'
  },
  sidebarCard: {
    flex: '1 1 300px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.75rem'
  },
  disabledInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderColor: 'transparent',
    color: 'var(--text-muted)',
    cursor: 'not-allowed'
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
  helpText: {
    color: 'var(--text-muted)',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
    display: 'block'
  },
  resumeInfoWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '1.5rem',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '12px',
    border: '1px dashed var(--border-color)'
  },
  resumeName: {
    fontSize: '0.85rem',
    color: 'var(--color-primary)',
    fontWeight: '600',
    marginTop: '0.25rem',
    wordBreak: 'break-all'
  },
  uploadBox: {
    border: '2px dashed var(--border-color)',
    borderRadius: '12px',
    padding: '2rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    textAlign: 'center',
    background: 'rgba(139, 92, 246, 0.02)',
    transition: 'border-color var(--transition-fast)'
  }
};

export default ProfilePage;
