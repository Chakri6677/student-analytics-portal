import React, { useState, useEffect } from 'react';
import { teacherApi } from '../api/teacherApi';
import { studentApi } from '../api/studentApi';
import { SubjectBarChart, SubjectPieChart } from '../charts/SubjectChart';
import { getUser } from '../auth/auth';

const SubjectAnalytics = () => {
  const [subjectAnalytics, setSubjectAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    fetchSubjectAnalytics();
  }, []);

  const fetchSubjectAnalytics = async () => {
    try {
      setLoading(true);
      let response;
      
      if (user?.role === 'TEACHER') {
        response = await teacherApi.getSubjectWiseRecords();
      } else {
        response = await studentApi.getSubjectAnalytics();
      }
      
      setSubjectAnalytics(response.data);
    } catch (error) {
      alert('Failed to load subject analytics');
    } finally {
      setLoading(false);
    }
  };

  const getOverallStats = () => {
    if (subjectAnalytics.length === 0) return {};
    
    const totalSubjects = subjectAnalytics.length;
    const avgMarks = subjectAnalytics.reduce((sum, s) => sum + s.averageMarks, 0) / totalSubjects;
    const avgAttendance = subjectAnalytics.reduce((sum, s) => sum + s.averageAttendance, 0) / totalSubjects;
    
    const bestSubject = subjectAnalytics.reduce((best, current) => 
      current.averageMarks > best.averageMarks ? current : best
    );
    
    const worstSubject = subjectAnalytics.reduce((worst, current) => 
      current.averageMarks < worst.averageMarks ? current : worst
    );
    
    return { totalSubjects, avgMarks, avgAttendance, bestSubject, worstSubject };
  };

  const stats = getOverallStats();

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
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm bg-success text-white">
            <div className="card-body">
              <h4 className="card-title mb-0">
                <i className="bi bi-book me-2"></i>
                Subject-wise Analytics
              </h4>
              <p className="mb-0">
                {user?.role === 'TEACHER' ? 'Class Performance Analysis' : 'My Subject Performance'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Total Subjects</h6>
              <h2 className="card-title text-primary">{stats.totalSubjects || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Avg Marks</h6>
              <h2 className="card-title text-info">{stats.avgMarks?.toFixed(1) || 0}%</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Avg Attendance</h6>
              <h2 className="card-title text-warning">{stats.avgAttendance?.toFixed(1) || 0}%</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Best Subject</h6>
              <h5 className="card-title text-success">
                {stats.bestSubject?.subjectName?.substring(0, 15) || 'N/A'}
              </h5>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-lg-8 mb-4">
          <div className="card shadow-sm h-100">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-bar-chart me-2"></i>
                Subject Performance Comparison
              </h5>
            </div>
            <div className="card-body">
              <SubjectBarChart data={subjectAnalytics} />
            </div>
          </div>
        </div>
        
        <div className="col-lg-4 mb-4">
          <div className="card shadow-sm h-100">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-pie-chart me-2"></i>
                Subject Distribution
              </h5>
            </div>
            <div className="card-body">
              <SubjectPieChart data={subjectAnalytics} />
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-table me-2"></i>
                Detailed Subject Analysis
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Subject</th>
                      <th>Avg Marks</th>
                      <th>Avg Attendance</th>
                      <th>Status</th>
                      <th>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjectAnalytics.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4">
                          <i className="bi bi-book display-4 text-muted mb-3"></i>
                          <p className="mb-0">No subject data available</p>
                        </td>
                      </tr>
                    ) : (
                      subjectAnalytics.map((subject, index) => (
                        <tr key={index}>
                          <td>
                            <strong>{subject.subjectName}</strong>
                            {subject.subjectName === stats.bestSubject?.subjectName && (
                              <span className="badge bg-success ms-2">Best</span>
                            )}
                            {subject.subjectName === stats.worstSubject?.subjectName && (
                              <span className="badge bg-warning ms-2">Needs Attention</span>
                            )}
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="progress flex-grow-1 me-2" style={{ height: '8px' }}>
                                <div 
                                  className={`progress-bar ${
                                    subject.averageMarks >= 75 ? 'bg-success' : 
                                    subject.averageMarks >= 60 ? 'bg-warning' : 'bg-danger'
                                  }`}
                                  role="progressbar" 
                                  style={{ width: `${subject.averageMarks}%` }}
                                ></div>
                              </div>
                              <span className={`badge ${
                                subject.averageMarks >= 75 ? 'bg-success' : 
                                subject.averageMarks >= 60 ? 'bg-warning' : 'bg-danger'
                              }`}>
                                {subject.averageMarks?.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${
                              subject.averageAttendance >= 85 ? 'bg-success' : 
                              subject.averageAttendance >= 75 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {subject.averageAttendance?.toFixed(1)}%
                            </span>
                          </td>
                          <td>
                            {subject.isEligible ? (
                              <span className="badge bg-success">Pass</span>
                            ) : (
                              <span className="badge bg-danger">Fail</span>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${
                              subject.averageMarks >= 80 ? 'bg-success' : 
                              subject.averageMarks >= 60 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {subject.averageMarks >= 80 ? 'Good' :
                               subject.averageMarks >= 60 ? 'Average' : 'Poor'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectAnalytics;