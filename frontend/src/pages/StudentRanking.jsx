import React, { useState, useEffect } from 'react';
import { studentApi } from '../api/studentApi';
import { teacherApi } from '../api/teacherApi';
import { getUser } from '../auth/auth';

const StudentRanking = () => {
  const [rankingData, setRankingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const user = getUser();

  useEffect(() => {
    fetchRankingData();
  }, []);

  const fetchRankingData = async () => {
    try {
      setLoading(true);
      let response;
      
      if (user?.role === 'TEACHER') {
        response = await teacherApi.getStudentRanking();
      } else {
        response = await studentApi.getRanking();
      }
      
      setRankingData(response.data);
    } catch (error) {
      alert('Failed to load ranking data');
    } finally {
      setLoading(false);
    }
  };

  // Filter students based on search
  const getFilteredStudents = () => {
    if (!searchTerm) return rankingData;
    
    const term = searchTerm.toLowerCase();
    return rankingData.filter(student => 
      student.name?.toLowerCase().includes(term) ||
      student.studentId?.toLowerCase().includes(term)
    );
  };

  // Pagination
  const filteredStudents = getFilteredStudents();
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  const getRankBadge = (rank) => {
    if (rank === 1) return <span className="badge bg-warning">🥇 1st</span>;
    if (rank === 2) return <span className="badge bg-secondary">🥈 2nd</span>;
    if (rank === 3) return <span className="badge bg-danger">🥉 3rd</span>;
    return <span className="badge bg-info">{rank}th</span>;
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
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h4 className="card-title mb-0">
                    <i className="bi bi-trophy text-warning me-2"></i>
                    Academic Ranking
                  </h4>
                  <p className="text-muted mb-0">Rankings based on cumulative GPA</p>
                </div>
                <div className="col-md-4">
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search by name or ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current User Rank Card (for students) */}
      {user?.role === 'STUDENT' && (
        <div className="row mb-4">
          <div className="col">
            <div className="card shadow-sm border-primary">
              <div className="card-body bg-light">
                <div className="row align-items-center">
                  <div className="col-md-3 text-center">
                    <div className="display-4 fw-bold text-primary">
                      #{rankingData.findIndex(s => s.studentId === user.studentId) + 1}
                    </div>
                    <div className="text-muted">Your Rank</div>
                  </div>
                  <div className="col-md-3 text-center">
                    <div className="display-6 fw-bold">
                      {rankingData.find(s => s.studentId === user.studentId)?.gpa?.toFixed(2) || '0.00'}
                    </div>
                    <div className="text-muted">Your GPA</div>
                  </div>
                  <div className="col-md-3 text-center">
                    <div className="display-6 fw-bold">{rankingData.length}</div>
                    <div className="text-muted">Total Students</div>
                  </div>
                  <div className="col-md-3 text-center">
                    <div className="display-6 fw-bold">
                      {rankingData.find(s => s.studentId === user.studentId)?.isEligible ? (
                        <span className="badge bg-success">Eligible</span>
                      ) : (
                        <span className="badge bg-danger">Not Eligible</span>
                      )}
                    </div>
                    <div className="text-muted">Status</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ranking Table */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-list-ol me-2"></i>
                Student Rankings
              </h5>
              <span className="badge bg-light text-primary">
                {filteredStudents.length} Students
              </span>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th width="100">Rank</th>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>GPA</th>
                      <th>Attendance</th>
                      <th>Status</th>
                      {user?.role === 'TEACHER' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {currentStudents.length === 0 ? (
                      <tr>
                        <td colSpan={user?.role === 'TEACHER' ? 7 : 6} className="text-center py-4">
                          <i className="bi bi-emoji-frown display-6 text-muted"></i>
                          <p className="mt-2">No students found</p>
                        </td>
                      </tr>
                    ) : (
                      currentStudents.map((student, index) => {
                        const rank = indexOfFirstItem + index + 1;
                        return (
                          <tr 
                            key={student.id || student.studentId}
                            className={user?.role === 'STUDENT' && user.studentId === student.studentId ? 'table-info' : ''}
                          >
                            <td className="align-middle">
                              <div className="d-flex align-items-center">
                                {getRankBadge(rank)}
                                {user?.role === 'STUDENT' && user.studentId === student.studentId && (
                                  <span className="badge bg-primary ms-2">YOU</span>
                                )}
                              </div>
                            </td>
                            <td className="align-middle">
                              <i className="bi bi-person-badge me-2 text-muted"></i>
                              {student.studentId || 'N/A'}
                            </td>
                            <td className="align-middle">
                              <strong>{student.name}</strong>
                            </td>
                            <td className="align-middle">
                              <div className="d-flex align-items-center">
                                <div className="gpa-circle me-2">
                                  <svg width="40" height="40">
                                    <circle 
                                      cx="20" 
                                      cy="20" 
                                      r="15" 
                                      fill="transparent" 
                                      stroke="#e9ecef" 
                                      strokeWidth="3"
                                    />
                                    <circle 
                                      cx="20" 
                                      cy="20" 
                                      r="15" 
                                      fill="transparent" 
                                      stroke={student.gpa >= 8 ? '#198754' : student.gpa >= 6 ? '#ffc107' : '#dc3545'}
                                      strokeWidth="3"
                                      strokeLinecap="round"
                                      strokeDasharray={`${(student.gpa / 10) * 94.2} 94.2`}
                                      transform="rotate(-90 20 20)"
                                    />
                                    <text 
                                      x="20" 
                                      y="23" 
                                      textAnchor="middle" 
                                      fontSize="10" 
                                      fontWeight="bold"
                                      fill="#495057"
                                    >
                                      {student.gpa?.toFixed(1) || '0.0'}
                                    </text>
                                  </svg>
                                </div>
                                <div>
                                  <div className="fw-bold">{student.gpa?.toFixed(2) || '0.00'}</div>
                                  <small className="text-muted">GPA</small>
                                </div>
                              </div>
                            </td>
                            <td className="align-middle">
                              <span className={`badge ${
                                (student.avgAttendance || 0) >= 85 ? 'bg-success' :
                                (student.avgAttendance || 0) >= 75 ? 'bg-warning' : 'bg-danger'
                              }`}>
                                {student.avgAttendance?.toFixed(1) || '0'}%
                              </span>
                            </td>
                            <td className="align-middle">
                              {student.isEligible ? (
                                <span className="badge bg-success">
                                  <i className="bi bi-check-circle me-1"></i>
                                  Eligible
                                </span>
                              ) : (
                                <span className="badge bg-danger">
                                  <i className="bi bi-exclamation-circle me-1"></i>
                                  Not Eligible
                                </span>
                              )}
                            </td>
                            {user?.role === 'TEACHER' && (
                              <td className="align-middle">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => {
                                    // View student details
                                    alert(`View details for ${student.name}`);
                                  }}
                                  title="View Details"
                                >
                                  <i className="bi bi-eye"></i>
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Pagination */}
            {filteredStudents.length > itemsPerPage && (
              <div className="card-footer">
                <nav aria-label="Ranking pagination">
                  <ul className="pagination justify-content-center mb-0">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <i className="bi bi-chevron-left"></i>
                      </button>
                    </li>
                    
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <li 
                          key={pageNum} 
                          className={`page-item ${currentPage === pageNum ? 'active' : ''}`}
                        >
                          <button
                            className="page-link"
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </button>
                        </li>
                      );
                    })}
                    
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <i className="bi bi-chevron-right"></i>
                      </button>
                    </li>
                  </ul>
                </nav>
                <div className="text-center mt-2">
                  <small className="text-muted">
                    Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredStudents.length)} of {filteredStudents.length} students
                  </small>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRanking;