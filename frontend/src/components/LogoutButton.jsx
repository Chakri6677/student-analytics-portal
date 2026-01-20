import React from 'react';

const LogoutButton = ({ onLogout }) => {
  return (
    <button 
      className="btn btn-outline-light btn-sm"
      onClick={onLogout}
      title="Logout"
    >
      <i className="bi bi-box-arrow-right me-1"></i>
      Logout
    </button>
  );
};

export default LogoutButton;