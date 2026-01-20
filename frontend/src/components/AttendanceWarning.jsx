import React from 'react';

const AttendanceWarning = ({ attendance, studentName }) => {
  if (attendance >= 75) return null;

  return (
    <div className="alert alert-warning d-flex align-items-center mb-2 mt-2">
      <i className="bi bi-exclamation-triangle-fill me-2"></i>
      <div>
        <strong>Attendance Warning!</strong> 
        <span className="ms-1">{studentName} has {attendance}% attendance (Minimum 75% required)</span>
      </div>
    </div>
  );
};

export default AttendanceWarning;