import React, { useState } from 'react';
import Papa from 'papaparse';
import { teacherApi } from '../api/teacherApi';
import { calculateGrade, checkEligibility } from '../utils/gpa';

const UploadCSV = () => {
  const [csvData, setCsvData] = useState([]);
  const [previewData, setPreviewData] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const validatedData = validateCSV(results.data);
        setPreviewData(validatedData.validData);
        setValidationErrors(validatedData.errors);
        setCsvData(results.data);
      },
      error: (error) => {
        alert('Error parsing CSV file: ' + error.message);
      }
    });
  };

  const validateCSV = (data) => {
    const errors = [];
    const validData = [];
    
    data.forEach((row, index) => {
      const rowErrors = [];
      
      // Required fields
      if (!row.studentId) rowErrors.push('Student ID is required');
      if (!row.subjectName) rowErrors.push('Subject name is required');
      
      // Numeric validation
      const marks = parseInt(row.marks);
      const attendance = parseInt(row.attendance);
      
      if (isNaN(marks) || marks < 0 || marks > 100) {
        rowErrors.push('Marks must be between 0 and 100');
      }
      
      if (isNaN(attendance) || attendance < 0 || attendance > 100) {
        rowErrors.push('Attendance must be between 0 and 100');
      }
      
      if (rowErrors.length === 0) {
        const grade = calculateGrade(marks);
        const isEligible = checkEligibility(attendance, marks);
        
        validData.push({
          studentId: row.studentId,
          subjectName: row.subjectName,
          marks: marks,
          attendance: attendance,
          grade,
          isEligible,
          semester: row.semester || '1'
        });
      } else {
        errors.push({
          row: index + 2,
          errors: rowErrors
        });
      }
    });
    
    return { validData, errors };
  };

  const handleUpload = async () => {
    if (validationErrors.length > 0) {
      alert('Please fix validation errors before uploading');
      return;
    }
    
    if (previewData.length === 0) {
      alert('No valid data to upload');
      return;
    }
    
    setUploading(true);
    try {
      await teacherApi.uploadCSV(previewData);
      alert(`${previewData.length} records uploaded successfully!`);
      setPreviewData([]);
      setCsvData([]);
      setValidationErrors([]);
      // Clear file input
      document.getElementById('csvFile').value = '';
    } catch (error) {
      alert('Failed to upload records: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const template = `studentId,subjectName,marks,attendance,semester
STU001,Mathematics,85,90,1
STU002,Physics,78,85,2
STU003,Chemistry,92,95,1`;
    
    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'record_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="container-fluid py-3">
      <div className="row justify-content-center">
        <div className="col-md-10">
          <div className="card shadow-sm">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-upload me-2"></i>
                Upload Records via CSV
              </h5>
            </div>
            <div className="card-body">
              <div className="mb-4">
                <label className="form-label">
                  <i className="bi bi-file-earmark-arrow-up text-success me-1"></i>
                  Select CSV File *
                </label>
                <input
                  type="file"
                  id="csvFile"
                  className="form-control"
                  accept=".csv"
                  onChange={handleFileUpload}
                />
                <div className="form-text">
                  Upload a CSV file with columns: studentId, subjectName, marks, attendance, semester
                </div>
              </div>

              {/* Template Download */}
              <div className="card mb-4">
                <div className="card-body">
                  <h6 className="card-title">
                    <i className="bi bi-download text-primary me-2"></i>
                    Download Template
                  </h6>
                  <p className="card-text">
                    Use this template to ensure proper CSV format. Semester is optional (default: 1).
                  </p>
                  <button
                    className="btn btn-outline-primary"
                    onClick={downloadTemplate}
                  >
                    <i className="bi bi-download me-1"></i>
                    Download Template CSV
                  </button>
                </div>
              </div>

              {validationErrors.length > 0 && (
                <div className="alert alert-danger">
                  <h6>
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Validation Errors ({validationErrors.length})
                  </h6>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>Row #</th>
                          <th>Errors</th>
                        </tr>
                      </thead>
                      <tbody>
                        {validationErrors.map((error, index) => (
                          <tr key={index}>
                            <td>{error.row}</td>
                            <td className="text-danger">{error.errors.join(', ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {previewData.length > 0 && (
                <>
                  <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    Previewing {previewData.length} valid records ready for upload
                  </div>
                  
                  <div className="table-responsive mb-4">
                    <table className="table table-sm table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Student ID</th>
                          <th>Subject</th>
                          <th>Marks</th>
                          <th>Attendance</th>
                          <th>Grade</th>
                          <th>Eligibility</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.slice(0, 10).map((row, index) => (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{row.studentId}</td>
                            <td>{row.subjectName}</td>
                            <td>{row.marks}%</td>
                            <td>{row.attendance}%</td>
                            <td>
                              <span className={`badge ${
                                row.grade === 'S' || row.grade === 'A' ? 'bg-success' :
                                row.grade === 'B' || row.grade === 'C' ? 'bg-warning' :
                                'bg-danger'
                              }`}>
                                {row.grade}
                              </span>
                            </td>
                            <td>
                              {row.isEligible ? (
                                <span className="badge bg-success">Eligible</span>
                              ) : (
                                <span className="badge bg-danger">Not Eligible</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {previewData.length > 10 && (
                      <div className="text-center text-muted">
                        ... and {previewData.length - 10} more records
                      </div>
                    )}
                  </div>
                  
                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-success"
                      onClick={handleUpload}
                      disabled={uploading}
                    >
                      {uploading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Uploading {previewData.length} Records...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-cloud-upload me-2"></i>
                          Upload {previewData.length} Records
                        </>
                      )}
                    </button>
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setPreviewData([]);
                        setCsvData([]);
                        setValidationErrors([]);
                        document.getElementById('csvFile').value = '';
                      }}
                    >
                      <i className="bi bi-x-circle me-2"></i>
                      Clear Preview
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadCSV;