import React, { useState, useEffect } from 'react';
import { teacherApi } from '../api/teacherApi';
import { calculateGrade, calculateGPA, checkEligibility } from '../utils/gpa';
import AttendanceWarning from '../components/AttendanceWarning';

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [studentsRes, recordsRes, summaryRes] = await Promise.all([
        teacherApi.getStudents(),
        teacherApi.getRecords(),
        teacherApi.getSummary()
      ]);
      
      console.log('Teacher dashboard data:', {
        students: studentsRes.data,
        records: recordsRes.data,
        summary: summaryRes.data
      });
      
      // Handle backend response structure
      setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
      setRecords(Array.isArray(recordsRes.data) ? recordsRes.data : []);
      setSummary(summaryRes.data || {});
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      alert('Failed to load dashboard data: ' + (error.message || 'Check console'));
      setStudents([]);
      setRecords([]);
      setSummary({});
    } finally {
      setLoading(false);
    }
  };

  const handleInlineEdit = async (recordId, field, value) => {
    try {
      const recordToUpdate = records.find(r => r.id === recordId);
      if (!recordToUpdate) {
        alert('Record not found');
        return;
      }
      
      const updatedRecord = { ...recordToUpdate, [field]: parseInt(value) || value };
      
      // Recalculate if marks or attendance changed
      if (field === 'marks' || field === 'attendance') {
        if (field === 'marks') {
          updatedRecord.grade = calculateGrade(updatedRecord.marks);
        }
        updatedRecord.isEligible = checkEligibility(
          updatedRecord.attendance, 
          updatedRecord.marks
        );
      }
      
      await teacherApi.updateRecord(recordId, updatedRecord);
      
      // Update local state
      setRecords(prev => prev.map(r => 
        r.id === recordId ? updatedRecord : r
      ));
      
      alert('Record updated successfully!');
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update record: ' + (error.message || 'Check console'));
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!window.confirm('Are you sure you want to delete this record?')) {
      return;
    }
    
    try {
      await teacherApi.deleteRecord(recordId);
      setRecords(prev => prev.filter(r => r.id !== recordId));
      alert('Record deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete record: ' + (error.message || 'Check console'));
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
      {/* Header */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm bg-primary text-white">
            <div className="card-body">
              <h4 className="card-title">
                <i className="bi bi-person-badge me-2"></i>
                Teacher Dashboard
              </h4>
              <p className="card-text">Academic Record Management</p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Total Students</h6>
              <h2 className="card-title text-primary">{summary?.totalStudents || students.length || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Eligible Students</h6>
              <h2 className="card-title text-success">{summary?.eligibleStudents || 0}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Avg GPA</h6>
              <h2 className="card-title text-info">{summary?.averageGpa?.toFixed(2) || '0.00'}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Total Records</h6>
              <h2 className="card-title text-warning">{summary?.totalRecords || records.length || 0}</h2>
            </div>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-journal-text me-2"></i>
                Academic Records ({records.length})
              </h5>
              <button 
                className="btn btn-light btn-sm"
                onClick={() => window.location.href = '/teacher/add-record'}
              >
                <i className="bi bi-plus-circle me-1"></i> Add Record
              </button>
            </div>
            <div className="card-body p-0">
              {records.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-journal-x display-4 text-muted"></i>
                  <p className="mt-3">No records found</p>
                  <button 
                    className="btn btn-primary mt-2"
                    onClick={() => window.location.href = '/teacher/add-record'}
                  >
                    <i className="bi bi-plus-circle me-1"></i> Add Your First Record
                  </button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Subject</th>
                        <th>Marks</th>
                        <th>Attendance</th>
                        <th>Grade</th>
                        <th>GPA</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((record) => (
                        <tr key={record.id}>
                          <td>{record.studentId || record.student?.studentId || 'N/A'}</td>
                          <td>{record.student?.name || 'N/A'}</td>
                          <td>{record.subjectName}</td>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm inline-edit-input"
                              value={record.marks}
                              onChange={(e) => handleInlineEdit(record.id, 'marks', parseInt(e.target.value))}
                              style={{ width: '80px' }}
                              min="0"
                              max="100"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm inline-edit-input"
                              value={record.attendance}
                              onChange={(e) => handleInlineEdit(record.id, 'attendance', parseInt(e.target.value))}
                              style={{ width: '80px' }}
                              min="0"
                              max="100"
                            />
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
                              <span className="badge bg-success">Eligible</span>
                            ) : (
                              <div>
                                <span className="badge bg-danger">Not Eligible</span>
                                {record.attendance < 75 && (
                                  <AttendanceWarning 
                                    attendance={record.attendance}
                                    studentName={record.student?.name}
                                  />
                                )}
                              </div>
                            )}
                          </td>
                          <td>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteRecord(record.id)}
                              title="Delete"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;