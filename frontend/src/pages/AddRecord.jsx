import React, { useState } from 'react';
import { teacherApi } from '../api/teacherApi';
import { calculateGrade, checkEligibility } from '../utils/gpa';

const AddRecord = () => {
  const [record, setRecord] = useState({
    studentId: '',
    subjectName: '',
    marks: '',
    attendance: '',
    semester: '1'
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!record.studentId || !record.subjectName || !record.marks || !record.attendance) {
      alert('Please fill all required fields');
      return;
    }

    const marksNum = parseInt(record.marks);
    const attendanceNum = parseInt(record.attendance);

    if (marksNum < 0 || marksNum > 100) {
      alert('Marks must be between 0 and 100');
      return;
    }

    if (attendanceNum < 0 || attendanceNum > 100) {
      alert('Attendance must be between 0 and 100');
      return;
    }

    setLoading(true);
    try {
      const grade = calculateGrade(marksNum);
      const isEligible = checkEligibility(attendanceNum, marksNum);
      
      const recordData = {
        ...record,
        marks: marksNum,
        attendance: attendanceNum,
        grade,
        isEligible
      };
      
      await teacherApi.createRecord(recordData);
      alert('Record added successfully!');
      
      // Reset form
      setRecord({
        studentId: '',
        subjectName: '',
        marks: '',
        attendance: '',
        semester: '1'
      });
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add record');
    } finally {
      setLoading(false);
    }
  };

  const calculatePreview = () => {
    const marks = parseInt(record.marks) || 0;
    const attendance = parseInt(record.attendance) || 0;
    const grade = calculateGrade(marks);
    const isEligible = checkEligibility(attendance, marks);
    
    return { grade, isEligible };
  };

  const preview = calculatePreview();

  return (
    <div className="container-fluid py-3">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-plus-circle me-2"></i>
                Add New Academic Record
              </h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-person-badge text-primary me-1"></i>
                      Student ID *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={record.studentId}
                      onChange={(e) => setRecord({...record, studentId: e.target.value})}
                      placeholder="Enter student ID"
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-book text-primary me-1"></i>
                      Subject Name *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={record.subjectName}
                      onChange={(e) => setRecord({...record, subjectName: e.target.value})}
                      placeholder="Enter subject name"
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-graph-up text-primary me-1"></i>
                      Marks (0-100) *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      value={record.marks}
                      onChange={(e) => setRecord({...record, marks: e.target.value})}
                      min="0"
                      max="100"
                      required
                    />
                    <div className="form-text">
                      Percentage marks obtained
                    </div>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-calendar-check text-primary me-1"></i>
                      Attendance (%) *
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      value={record.attendance}
                      onChange={(e) => setRecord({...record, attendance: e.target.value})}
                      min="0"
                      max="100"
                      required
                    />
                    <div className="form-text">
                      Attendance percentage (75% minimum for eligibility)
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-calendar-month text-primary me-1"></i>
                      Semester
                    </label>
                    <select
                      className="form-select"
                      value={record.semester}
                      onChange={(e) => setRecord({...record, semester: e.target.value})}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                        <option key={sem} value={sem.toString()}>Semester {sem}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      <i className="bi bi-eye text-primary me-1"></i>
                      Auto Preview
                    </label>
                    <div className="border rounded p-3 bg-light">
                      <div className="row">
                        <div className="col-6">
                          <p className="mb-1"><strong>Grade:</strong></p>
                          <span className={`badge ${
                            preview.grade === 'S' || preview.grade === 'A' ? 'bg-success' :
                            preview.grade === 'B' || preview.grade === 'C' ? 'bg-warning' :
                            'bg-danger'
                          }`}>
                            {preview.grade || 'N/A'}
                          </span>
                        </div>
                        <div className="col-6">
                          <p className="mb-1"><strong>Eligibility:</strong></p>
                          {preview.isEligible ? (
                            <span className="badge bg-success">Eligible</span>
                          ) : (
                            <span className="badge bg-danger">Not Eligible</span>
                          )}
                        </div>
                      </div>
                      {parseInt(record.attendance) < 75 && record.attendance && (
                        <div className="alert alert-warning mt-2 mb-0 py-1">
                          <i className="bi bi-exclamation-triangle me-1"></i>
                          Attendance below 75% - Student will be marked Not Eligible
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                  <button 
                    type="button" 
                    className="btn btn-outline-secondary me-2"
                    onClick={() => window.history.back()}
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-left me-1"></i>
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-save me-2"></i>
                        Save Record
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Instructions */}
          <div className="card shadow-sm mt-4">
            <div className="card-header bg-info text-white">
              <h6 className="mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Instructions
              </h6>
            </div>
            <div className="card-body">
              <ul className="mb-0">
                <li>All fields marked with * are required</li>
                <li>Marks should be entered as percentage (0-100)</li>
                <li>Attendance below 75% will make student Not Eligible</li>
                <li>Grade and eligibility are calculated automatically</li>
                <li>For multiple records, use the CSV Upload feature</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddRecord;