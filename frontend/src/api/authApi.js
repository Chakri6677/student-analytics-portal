import axiosInstance from './axiosInstance';

export const authApi = {
  login: (credentials) => axiosInstance.post('/auth/authenticate', credentials),
  register: (userData) => axiosInstance.post('/auth/register', userData),
  test: () => axiosInstance.get('/auth/test')
};