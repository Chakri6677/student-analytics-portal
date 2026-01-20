import React from 'react';

const RankingTable = ({ students, currentStudentId }) => {
  const getRankBadge = (rank) => {
    if (rank === 1) return <span className="badge bg-warning">🥇 1st</span>;
    if (rank === 2) return <span className="badge bg-secondary">🥈 2nd</span>;
    if (rank === 3) return <span className="badge bg-danger">🥉 3rd</span>;
    return <span className="badge bg-info">{rank}th</span>;
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-primary text-white">
        <h5 className="mb-0"><i className="bi bi-trophy me-2"></i>Student Ranking</h5>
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
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr 
                  key={student.id} 
                  className={currentStudentId === student.id ? 'table-info' : ''}
                >
                  <td>{getRankBadge(index + 1)}</td>
                  <td>{student.studentId}</td>
                  <td>{student.name}</td>
                  <td>
                    <span className={`badge ${student.gpa >= 8 ? 'bg-success' : student.gpa >= 6 ? 'bg-warning' : 'bg-danger'}`}>
                      {student.gpa?.toFixed(2) || 'N/A'}
                    </span>
                  </td>
                  <td>
                    {student.isEligible ? (
                      <span className="badge bg-success">Eligible</span>
                    ) : (
                      <span className="badge bg-danger">Not Eligible</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RankingTable;