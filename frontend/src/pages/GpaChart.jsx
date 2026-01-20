import React, { useState, useEffect } from 'react';
import { studentApi } from '../api/studentApi';
import StudentGpaChart from '../charts/StudentGpaChart';

const GpaChart = () => {
  const [gpaData, setGpaData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGpaData();
  }, []);

  const fetchGpaData = async () => {
    try {
      setLoading(true);
      const response = await studentApi.getGpaChart();
      setGpaData(response.data);
    } catch (error) {
      alert('Failed to load GPA data');
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    if (gpaData.length === 0) return {};
    
    const gpas = gpaData.map(item => item.gpa);
    const maxGpa = Math.max(...gpas);
    const minGpa = Math.min(...gpas);
    const avgGpa = gpas.reduce((sum, gpa) => sum + gpa, 0) / gpas.length;
    
    const trend = gpaData.length >= 2 ? 
      (gpaData[gpaData.length - 1].gpa - gpaData[0].gpa) : 0;
    
    const bestSemester = gpaData.reduce((best, current) => 
      current.gpa > best.gpa ? current : best
    );
    
    const worstSemester = gpaData.reduce((worst, current) => 
      current.gpa < worst.gpa ? current : worst
    );
    
    return { maxGpa, minGpa, avgGpa, trend, bestSemester, worstSemester };
  };

  const stats = calculateStatistics();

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
                <i className="bi bi-graph-up-arrow me-2"></i>
                GPA Progress & Analysis
              </h4>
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
                {gpaData.length > 0 ? gpaData[gpaData.length - 1].gpa.toFixed(2) : '0.00'}
              </h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Average GPA</h6>
              <h2 className="card-title text-info">{stats.avgGpa?.toFixed(2) || '0.00'}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Highest GPA</h6>
              <h2 className="card-title text-success">{stats.maxGpa?.toFixed(2) || '0.00'}</h2>
              <small className="text-muted">{stats.bestSemester?.semester || 'N/A'}</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6 className="card-subtitle mb-2 text-muted">Lowest GPA</h6>
              <h2 className="card-title text-danger">{stats.minGpa?.toFixed(2) || '0.00'}</h2>
              <small className="text-muted">{stats.worstSemester?.semester || 'N/A'}</small>
            </div>
          </div>
        </div>
      </div>

      {/* GPA Chart */}
      <div className="row mb-4">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-graph-up me-2"></i>
                GPA Progress Over Time
              </h5>
            </div>
            <div className="card-body">
              <StudentGpaChart data={gpaData} />
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="row">
        <div className="col">
          <div className="card shadow-sm">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-table me-2"></i>
                Semester-wise GPA Details
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Semester</th>
                      <th>GPA</th>
                      <th>Grade</th>
                      <th>Performance</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gpaData.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4">
                          <i className="bi bi-graph-up display-4 text-muted mb-3"></i>
                          <p className="mb-0">No GPA data available</p>
                        </td>
                      </tr>
                    ) : (
                      gpaData.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <strong>{item.semester}</strong>
                            {item.semester === stats.bestSemester?.semester && (
                              <span className="badge bg-success ms-2">Best</span>
                            )}
                            {item.semester === stats.worstSemester?.semester && (
                              <span className="badge bg-warning ms-2">Needs Improvement</span>
                            )}
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="progress flex-grow-1 me-2" style={{ height: '8px' }}>
                                <div 
                                  className={`progress-bar ${
                                    item.gpa >= 9 ? 'bg-success' : 
                                    item.gpa >= 7 ? 'bg-warning' : 'bg-danger'
                                  }`}
                                  role="progressbar" 
                                  style={{ width: `${item.gpa * 10}%` }}
                                ></div>
                              </div>
                              <span className={`badge ${
                                item.gpa >= 9 ? 'bg-success' : 
                                item.gpa >= 7 ? 'bg-warning' : 'bg-danger'
                              }`}>
                                {item.gpa.toFixed(2)}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${
                              item.gpa >= 9 ? 'bg-success' : 
                              item.gpa >= 7 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {item.gpa >= 9 ? 'A+' :
                               item.gpa >= 8 ? 'A' :
                               item.gpa >= 7 ? 'B+' :
                               item.gpa >= 6 ? 'B' :
                               item.gpa >= 5 ? 'C' : 'D'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${
                              item.gpa >= 9 ? 'bg-success' : 
                              item.gpa >= 8 ? 'bg-primary' :
                              item.gpa >= 7 ? 'bg-info' :
                              item.gpa >= 6 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {item.gpa >= 9 ? 'Excellent' :
                               item.gpa >= 8 ? 'Very Good' :
                               item.gpa >= 7 ? 'Good' :
                               item.gpa >= 6 ? 'Average' : 'Poor'}
                            </span>
                          </td>
                          <td>
                            <small className="text-muted">
                              {item.gpa >= 9 ? 'Outstanding performance' :
                               item.gpa >= 8 ? 'Very good performance' :
                               item.gpa >= 7 ? 'Good performance' :
                               item.gpa >= 6 ? 'Satisfactory' :
                               'Needs improvement'}
                            </small>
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

export default GpaChart;