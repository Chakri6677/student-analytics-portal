import React, { useState, useEffect } from 'react';
import { studentApi } from '../api/studentApi';
import StudentGpaChart from '../charts/StudentGpaChart';
import { SubjectBarChart } from '../charts/SubjectChart';
import { getUser } from '../auth/auth';

const StudentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [subjectAnalytics, setSubjectAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardRes, analyticsRes] = await Promise.all([
        studentApi.getDashboard(),
        studentApi.getSubjectAnalytics()
      ]);
      
      console.log('Dashboard response:', dashboardRes.data);
      console.log('Subject analytics:', analyticsRes.data);
      
      // Handle the backend response structure
      const dashboard = dashboardRes.data || {};
      const analytics = Array.isArray(analyticsRes.data) ? analyticsRes.data : [];
      
      setDashboardData(dashboard);
      setSubjectAnalytics(analytics);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      alert('Failed to load dashboard data: ' + (error.message || 'Check console for details'));
      // Set default data
      setDashboardData({
        studentId: user?.studentId || 'N/A',
        studentName: user?.name || 'Student',
        currentGpa: 0.0,
        rank: 0,
        totalSubjects: 0,
        isEligible: false,
        avgAttendance: 0.0,
        avgMarks: 0.0,
        subjectsPassed: 0,
        bestSubject: 'N/A',
        gpaHistory: []
      });
      setSubjectAnalytics([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      {/* Welcome Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm bg-primary text-white">
            <div className="card-body">
              <h4 className="card-title">
                <i className="bi bi-person-circle me-2"></i>
                Welcome, {dashboardData?.studentName || user?.name || 'Student'}
              </h4>
              <p className="card-text">Student ID: {dashboardData?.studentId || user?.studentId || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Current GPA</h6>
              <h2 className="card-title text-primary">
                {dashboardData?.currentGpa?.toFixed(2) || '0.00'}
              </h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Rank</h6>
              <h2 className="card-title text-success">
                #{dashboardData?.rank || 'N/A'}
              </h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Total Subjects</h6>
              <h2 className="card-title text-info">
                {dashboardData?.totalSubjects || 0}
              </h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Status</h6>
              <h5>
                {dashboardData?.isEligible ? (
                  <span className="badge bg-success">Eligible</span>
                ) : (
                  <span className="badge bg-danger">Not Eligible</span>
                )}
              </h5>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-md-8">
          <StudentGpaChart data={dashboardData?.gpaHistory || []} />
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm h-100">
            <div className="card-header">
              <h5 className="mb-0">Academic Stats</h5>
            </div>
            <div className="card-body">
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between">
                  <span>Attendance Average</span>
                  <span className="badge bg-info">
                    {dashboardData?.avgAttendance?.toFixed(1) || 0}%
                  </span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Marks Average</span>
                  <span className="badge bg-success">
                    {dashboardData?.avgMarks?.toFixed(1) || 0}%
                  </span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Subjects Passed</span>
                  <span className="badge bg-primary">
                    {dashboardData?.subjectsPassed || 0}/{dashboardData?.totalSubjects || 0}
                  </span>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Best Subject</span>
                  <span className="badge bg-success">
                    {dashboardData?.bestSubject || 'N/A'}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Performance */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header">
              <h5 className="mb-0">Subject Performance</h5>
            </div>
            <div className="card-body">
              {subjectAnalytics.length > 0 ? (
                <SubjectBarChart data={subjectAnalytics} />
              ) : (
                <div className="text-center py-4">
                  <i className="bi bi-book display-4 text-muted"></i>
                  <p className="mt-3">No subject data available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;