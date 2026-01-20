import React, { useState, useEffect } from 'react';
import { studentApi } from '../api/studentApi';
import { calculateGrade, calculateGPA } from '../utils/gpa';

const StudentRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await studentApi.getRecords();
      setRecords(response.data);
    } catch (error) {
      alert('Failed to load records');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredRecords = () => {
    if (filter === 'all') return records;
    if (filter === 'passed') return records.filter(r => r.isEligible);
    if (filter === 'failed') return records.filter(r => !r.isEligible);
    return records;
  };

  const calculateOverallStats = () => {
    const total = records.length;
    const passed = records.filter(r => r.isEligible).length;
    const avgMarks = records.reduce((sum, r) => sum + r.marks, 0) / total || 0;
    const avgAttendance = records.reduce((sum, r) => sum + r.attendance, 0) / total || 0;
    
    return { total, passed, avgMarks, avgAttendance };
  };

  const stats = calculateOverallStats();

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
          <div className="card shadow-sm bg-primary text-white">
            <div className="card-body">
              <h4 className="card-title mb-0">
                <i className="bi bi-journal-text me-2"></i>
                My Academic Records
              </h4>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Total Subjects</h6>
              <h2 className="card-title text-primary">{stats.total}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Subjects Passed</h6>
              <h2 className="card-title text-success">{stats.passed}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Avg Marks</h6>
              <h2 className="card-title text-info">{stats.avgMarks.toFixed(1)}%</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Avg Attendance</h6>
              <h2 className="card-title text-warning">{stats.avgAttendance.toFixed(1)}%</h2>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <h6 className="mb-0">Filter Records</h6>
                <div className="btn-group" role="group">
                  <button
                    className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('all')}
                  >
                    All
                  </button>
                  <button
                    className={`btn btn-sm ${filter === 'passed' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('passed')}
                  >
                    Passed
                  </button>
                  <button
                    className={`btn btn-sm ${filter === 'failed' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setFilter('failed')}
                  >
                    Failed
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-table me-2"></i>
                Academic Records ({getFilteredRecords().length})
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Subject</th>
                      <th>Semester</th>
                      <th>Marks</th>
                      <th>Attendance</th>
                      <th>Grade</th>
                      <th>GPA Points</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredRecords().length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-4">
                          <i className="bi bi-journal-x display-4 text-muted mb-3"></i>
                          <p className="mb-0">No records found</p>
                        </td>
                      </tr>
                    ) : (
                      getFilteredRecords().map((record) => (
                        <tr key={record.id}>
                          <td>
                            <strong>{record.subjectName}</strong>
                          </td>
                          <td>
                            <span className="badge bg-secondary">Sem {record.semester || 1}</span>
                          </td>
                          <td>
                            <span className={`badge ${
                              record.marks >= 75 ? 'bg-success' : 
                              record.marks >= 50 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {record.marks}%
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              record.attendance >= 85 ? 'bg-success' : 
                              record.attendance >= 75 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {record.attendance}%
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              record.grade === 'S' || record.grade === 'A' ? 'bg-success' :
                              record.grade === 'B' || record.grade === 'C' ? 'bg-warning' :
                              'bg-danger'
                            }`}>
                              {record.grade}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {calculateGPA(record.grade).toFixed(1)}
                            </span>
                          </td>
                          <td>
                            {record.isEligible ? (
                              <span className="badge bg-success">
                                <i className="bi bi-check-circle me-1"></i>
                                Pass
                              </span>
                            ) : (
                              <span className="badge bg-danger">
                                <i className="bi bi-exclamation-circle me-1"></i>
                                Fail
                              </span>
                            )}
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

export default StudentRecords;