import axiosInstance from './axiosInstance';

export const studentApi = {
  // Dashboard & Performance
  getDashboard: () => axiosInstance.get('/students/dashboard'),
  getSummary: () => axiosInstance.get('/students/summary'),
  
  // Records & Grades
  getRecords: () => axiosInstance.get('/students/records'),
  getSubjectAnalytics: () => axiosInstance.get('/students/subject-analytics'),
  
  // Ranking & GPA
  getRanking: () => axiosInstance.get('/students/ranking'),
  getGpaChart: () => axiosInstance.get('/students/gpa-chart'),
  
  // Attendance
  getAttendanceSummary: () => axiosInstance.get('/students/attendance-summary'),
  
  // Profile
  getProfile: () => axiosInstance.get('/students/profile'),
  updateProfile: (profileData) => axiosInstance.put('/students/profile', profileData),
};