import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import TopNavbar from './components/TopNavbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentRanking from './pages/StudentRanking';
import StudentRecords from './pages/StudentRecords';
import GpaChart from './pages/GpaChart';
import SubjectAnalytics from './pages/SubjectAnalytics';
import AddRecord from './pages/AddRecord';
import UploadCSV from './pages/UploadCSV';
import NotEligibleStudents from './pages/NotEligibleStudents';
import './styles/vtop.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Student Routes */}
        <Route path="/student/*" element={
          <ProtectedRoute role="STUDENT">
            <div className="d-flex flex-column min-vh-100">
              <TopNavbar />
              <div className="d-flex flex-grow-1">
                <Sidebar />
                <main className="flex-grow-1 p-3 overflow-auto bg-light">
                  <Routes>
                    <Route path="dashboard" element={<StudentDashboard />} />
                    <Route path="ranking" element={<StudentRanking />} />
                    <Route path="records" element={<StudentRecords />} />
                    <Route path="gpa-chart" element={<GpaChart />} />
                    <Route path="subject-analytics" element={<SubjectAnalytics />} />
                    <Route index element={<Navigate to="dashboard" />} />
                  </Routes>
                </main>
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        {/* Teacher Routes */}
        <Route path="/teacher/*" element={
          <ProtectedRoute role="TEACHER">
            <div className="d-flex flex-column min-vh-100">
              <TopNavbar />
              <div className="d-flex flex-grow-1">
                <Sidebar />
                <main className="flex-grow-1 p-3 overflow-auto bg-light">
                  <Routes>
                    <Route path="dashboard" element={<TeacherDashboard />} />
                    <Route path="ranking" element={<StudentRanking />} />
                    <Route path="add-record" element={<AddRecord />} />
                    <Route path="upload-csv" element={<UploadCSV />} />
                    <Route path="not-eligible" element={<NotEligibleStudents />} />
                    <Route path="subject-wise" element={<SubjectAnalytics />} />
                    <Route index element={<Navigate to="dashboard" />} />
                  </Routes>
                </main>
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;