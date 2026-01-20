import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import '../styles/login.css';

const Login = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('student');
  const [loginData, setLoginData] = useState({
    username: '',
    password: ''
  });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    role: 'STUDENT',
    studentId: ''
  });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginData.username || !loginData.password) {
      alert('Please enter username and password');
      return;
    }

    setLoading(true);
    try {
      console.log('Attempting login with:', loginData);
      const response = await authApi.login(loginData);
      console.log('Login response:', response.data);
      
      const { token, username, role, name, studentId, message } = response.data;
      
      if (!token) {
        throw new Error('No token received');
      }
      
      // Create user object
      const user = {
        username,
        role,
        name,
        studentId
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      console.log('Token saved, user:', user);
      
      alert(message || 'Login successful!');
      
      // Redirect based on role
      if (role === 'TEACHER') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Login failed. Please check credentials.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!registerData.name || !registerData.email || !registerData.username || !registerData.password) {
      alert('Please fill all required fields');
      return;
    }
    
    if (registerData.role === 'STUDENT' && !registerData.studentId) {
      alert('Student ID is required for student registration');
      return;
    }

    setLoading(true);
    try {
      console.log('Registering with:', registerData);
      const response = await authApi.register(registerData);
      console.log('Register response:', response.data);
      
      if (response.data.status === 'success') {
        alert('Registration successful! Please login.');
        setActiveTab('student');
        // Reset form
        setRegisterData({
          name: '',
          email: '',
          username: '',
          password: '',
          role: 'STUDENT',
          studentId: ''
        });
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.response?.data?.message || error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container vtop-login">
      <div className="login-card">
        <div className="text-center mb-4">
          <i className="bi bi-graph-up-arrow login-logo"></i>
          <h2 className="mt-3">Student Analytics Portal</h2>
          <p className="text-muted">Academic Performance Tracking System</p>
        </div>

        <ul className="nav nav-tabs justify-content-center mb-4">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'student' ? 'active' : ''}`}
              onClick={() => setActiveTab('student')}
              disabled={loading}
            >
              <i className="bi bi-person me-1"></i> Student Login
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'teacher' ? 'active' : ''}`}
              onClick={() => setActiveTab('teacher')}
              disabled={loading}
            >
              <i className="bi bi-person-badge me-1"></i> Teacher Login
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => setActiveTab('register')}
              disabled={loading}
            >
              <i className="bi bi-person-plus me-1"></i> Register
            </button>
          </li>
        </ul>

        {activeTab === 'register' ? (
          <form onSubmit={handleRegister}>
            <div className="mb-3">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                value={registerData.name}
                onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-control"
                value={registerData.email}
                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Username *</label>
              <input
                type="text"
                className="form-control"
                value={registerData.username}
                onChange={(e) => setRegisterData({...registerData, username: e.target.value})}
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Password *</label>
              <input
                type="password"
                className="form-control"
                value={registerData.password}
                onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                required
                disabled={loading}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Role *</label>
              <select
                className="form-select"
                value={registerData.role}
                onChange={(e) => setRegisterData({...registerData, role: e.target.value, studentId: e.target.value === 'TEACHER' ? '' : registerData.studentId})}
                required
                disabled={loading}
              >
                <option value="STUDENT">Student</option>
                <option value="TEACHER">Teacher</option>
              </select>
            </div>
            {registerData.role === 'STUDENT' && (
              <div className="mb-3">
                <label className="form-label">Student ID *</label>
                <input
                  type="text"
                  className="form-control"
                  value={registerData.studentId}
                  onChange={(e) => setRegisterData({...registerData, studentId: e.target.value})}
                  required
                  disabled={loading}
                />
              </div>
            )}
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Processing...
                </>
              ) : (
                'Register Account'
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                required
                disabled={loading}
                placeholder="Enter your username"
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                required
                disabled={loading}
                placeholder="Enter your password"
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Logging in...
                </>
              ) : (
                `Login as ${activeTab === 'teacher' ? 'Teacher' : 'Student'}`
              )}
            </button>
          </form>
        )}

        {/* Debug info (remove in production) */}
        <div className="mt-3 text-center">
          <small className="text-muted">
            Backend: http://localhost:8080
            {activeTab === 'teacher' && ' (Use teacher credentials)'}
          </small>
        </div>
      </div>
    </div>
  );
};

export default Login;