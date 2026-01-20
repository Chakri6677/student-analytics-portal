import React from 'react';
import { NavLink } from 'react-router-dom';
import { getRole } from '../auth/auth';
import '../styles/vtop.css';

const Sidebar = () => {
  const role = getRole();

  const teacherLinks = [
    { to: '/teacher/dashboard', icon: 'bi-speedometer2', text: 'Dashboard' },
    { to: '/teacher/ranking', icon: 'bi-trophy', text: 'Student Ranking' },
    { to: '/teacher/add-record', icon: 'bi-plus-circle', text: 'Add Record' },
    { to: '/teacher/upload-csv', icon: 'bi-upload', text: 'Upload CSV' },
    { to: '/teacher/not-eligible', icon: 'bi-exclamation-triangle', text: 'Not Eligible' },
    { to: '/teacher/subject-wise', icon: 'bi-book', text: 'Subject Analytics' },
  ];

  const studentLinks = [
    { to: '/student/dashboard', icon: 'bi-speedometer2', text: 'Dashboard' },
    { to: '/student/records', icon: 'bi-journal-text', text: 'My Records' },
    { to: '/student/ranking', icon: 'bi-trophy', text: 'Ranking' },
    { to: '/student/gpa-chart', icon: 'bi-graph-up', text: 'GPA Chart' },
    { to: '/student/subject-analytics', icon: 'bi-pie-chart', text: 'Subject Analytics' },
  ];

  const links = role === 'TEACHER' ? teacherLinks : studentLinks;

  return (
    <div className="sidebar bg-light">
      <div className="sidebar-sticky pt-3">
        <ul className="nav flex-column">
          {links.map((link, index) => (
            <li className="nav-item" key={index}>
              <NavLink
                to={link.to}
                className={({ isActive }) => 
                  `nav-link d-flex align-items-center ${isActive ? 'active' : ''}`
                }
              >
                <i className={`${link.icon} me-2`}></i>
                {link.text}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;