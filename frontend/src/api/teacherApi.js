import axiosInstance from './axiosInstance';

export const teacherApi = {
  // Dashboard & Analytics
  getDashboard: () => axiosInstance.get('/teachers/dashboard'),
  getSummary: () => axiosInstance.get('/teachers/summary'),
  
  // Student Management
  getStudents: () => axiosInstance.get('/teachers/students'),
  getNotEligibleStudents: () => axiosInstance.get('/teachers/students/not-eligible'),
  getStudentRanking: () => axiosInstance.get('/teachers/students/ranking'),
  
  // Record Management
  getRecords: () => axiosInstance.get('/teachers/records'),
  createRecord: (recordData) => axiosInstance.post('/teachers/records', recordData),
  updateRecord: (id, recordData) => axiosInstance.put(`/teachers/records/${id}`, recordData),
  deleteRecord: (id) => axiosInstance.delete(`/teachers/records/${id}`),
  uploadCSV: (csvData) => axiosInstance.post('/teachers/records/csv', csvData),
  
  // Subject Analytics
  getSubjectWiseRecords: () => axiosInstance.get('/teachers/records/subject-wise'),
};