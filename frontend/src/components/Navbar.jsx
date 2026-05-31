import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, User, LogOut, PlusCircle, LayoutDashboard, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar animate-fade-in">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={() => setIsOpen(false)}>
          <Briefcase size={22} color="#8b5cf6" style={{ filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.4))' }} />
          <span>Job<span className="navbar-logo-accent">Sphere</span></span>
        </Link>

        {/* Mobile menu toggle */}
        <button className="navbar-toggle" onClick={toggleMenu}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Links */}
        <div className={`navbar-menu ${isOpen ? 'open' : ''}`}>
          <Link to="/" className={`navbar-link ${isActive('/')}`} onClick={() => setIsOpen(false)}>
            Search Jobs
          </Link>
          
          {user ? (
            <>
              {user.role === 'employer' ? (
                <>
                  <Link to="/dashboard" className={`navbar-link ${isActive('/dashboard')}`} onClick={() => setIsOpen(false)}>
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <Link to="/jobs/create" className={`navbar-link ${isActive('/jobs/create')}`} onClick={() => setIsOpen(false)}>
                    <PlusCircle size={16} /> Post a Job
                  </Link>
                </>
              ) : (
                <Link to="/dashboard" className={`navbar-link ${isActive('/dashboard')}`} onClick={() => setIsOpen(false)}>
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
              )}
              
              <Link to="/profile" className={`navbar-link ${isActive('/profile')}`} onClick={() => setIsOpen(false)}>
                <User size={16} /> Profile
              </Link>

              <div className="navbar-user-section">
                <span className="navbar-username">{user.name}</span>
                <span className={user.role === 'employer' ? 'badge badge-success' : 'badge badge-primary'}>
                  {user.role === 'employer' ? 'Employer' : 'Seeker'}
                </span>
                <button onClick={handleLogout} className="navbar-logout-btn">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="navbar-auth-buttons">
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setIsOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setIsOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
