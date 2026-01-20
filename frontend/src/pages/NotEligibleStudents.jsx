import React, { useState, useEffect } from 'react';
import { teacherApi } from '../api/teacherApi';

const NotEligibleStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchNotEligibleStudents();
  }, []);

  const fetchNotEligibleStudents = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getNotEligibleStudents();
      setStudents(response.data);
    } catch (error) {
      alert('Failed to load not eligible students');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredStudents = () => {
    if (!searchTerm) return students;
    
    const term = searchTerm.toLowerCase();
    return students.filter(student => 
      student.name?.toLowerCase().includes(term) ||
      student.studentId?.toLowerCase().includes(term)
    );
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
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm bg-danger text-white">
            <div className="card-body">
              <h4 className="card-title mb-0">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Not Eligible Students
              </h4>
              <p className="mb-0">Students requiring academic attention</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name or student ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button 
                  className="btn btn-outline-secondary" 
                  onClick={() => setSearchTerm('')}
                  disabled={!searchTerm}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="row">
                <div className="col-md-4 text-center">
                  <h2 className="text-danger">{students.length}</h2>
                  <p className="text-muted mb-0">Not Eligible Students</p>
                </div>
                <div className="col-md-4 text-center">
                  <h2 className="text-warning">
                    {students.filter(s => s.avgAttendance < 75).length}
                  </h2>
                  <p className="text-muted mb-0">Low Attendance</p>
                </div>
                <div className="col-md-4 text-center">
                  <h2 className="text-info">
                    {students.filter(s => s.avgMarks < 40).length}
                  </h2>
                  <p className="text-muted mb-0">Low Marks</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header bg-danger text-white">
              <h5 className="mb-0">
                <i className="bi bi-people me-2"></i>
                Students Needing Attention ({getFilteredStudents().length})
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Avg Marks</th>
                      <th>Avg Attendance</th>
                      <th>GPA</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredStudents().length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4">
                          <i className="bi bi-check-circle display-4 text-success mb-3"></i>
                          <p className="mb-0">All students are eligible!</p>
                        </td>
                      </tr>
                    ) : (
                      getFilteredStudents().map((student) => (
                        <tr key={student.id}>
                          <td className="align-middle">
                            <i className="bi bi-person-badge text-muted me-2"></i>
                            {student.studentId}
                          </td>
                          <td className="align-middle">
                            <strong>{student.name}</strong>
                          </td>
                          <td className="align-middle">
                            <span className={`badge ${
                              student.avgMarks >= 60 ? 'bg-success' : 
                              student.avgMarks >= 40 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {student.avgMarks?.toFixed(1) || 0}%
                            </span>
                          </td>
                          <td className="align-middle">
                            <span className={`badge ${
                              student.avgAttendance >= 85 ? 'bg-success' : 
                              student.avgAttendance >= 75 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {student.avgAttendance?.toFixed(1) || 0}%
                            </span>
                          </td>
                          <td className="align-middle">
                            <span className={`badge ${
                              student.gpa >= 8 ? 'bg-success' :
                              student.gpa >= 6 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {student.gpa?.toFixed(2) || '0.00'}
                            </span>
                          </td>
                          <td className="align-middle">
                            <span className="badge bg-danger">
                              <i className="bi bi-exclamation-circle me-1"></i>
                              Not Eligible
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

export default NotEligibleStudents;