import React from 'react';
import { getUser, clearAuth } from '../auth/auth';
import '../styles/vtop.css';

const TopNavbar = () => {
  const user = getUser();

  const handleLogout = () => {
    clearAuth();
    window.location.href = '/login';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary vtop-navbar">
      <div className="container-fluid">
        <div className="navbar-brand d-flex align-items-center">
          <i className="bi bi-graph-up me-2"></i>
          <span>Student Analytics Portal</span>
        </div>
        
        <div className="d-flex align-items-center">
          <span className="navbar-text me-3 text-white">
            <i className="bi bi-person-circle me-1"></i>
            {user?.name || 'User'} | {user?.role === 'TEACHER' ? 'Teacher' : 'Student'}
            {user?.studentId && ` (${user.studentId})`}
          </span>
          <button 
            className="btn btn-outline-light btn-sm"
            onClick={handleLogout}
            title="Logout"
          >
            <i className="bi bi-box-arrow-right me-1"></i>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default TopNavbar;