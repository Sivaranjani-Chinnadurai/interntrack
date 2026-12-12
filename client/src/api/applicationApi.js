import axiosInstance from './axiosInstance';

const unwrap = (response) => response.data;
const applicationFrom = (response) => response.data.data?.application || response.data.application;

export const fetchApplications = async (params = {}) => {
  const response = await axiosInstance.get('/applications', { params });
  return response.data.data || response.data;
};

export const fetchApplication = async (id) => applicationFrom(await axiosInstance.get(`/applications/${id}`));
export const createApplication = async (payload) => applicationFrom(await axiosInstance.post('/applications', payload));
export const updateApplication = async (id, payload) => applicationFrom(await axiosInstance.put(`/applications/${id}`, payload));
export const deleteApplication = async (id) => unwrap(await axiosInstance.delete(`/applications/${id}`));
export const updateApplicationStatus = async (id, status) => applicationFrom(await axiosInstance.patch(`/applications/${id}/status`, { status }));
export const fetchStats = async () => {
  const response = await axiosInstance.get('/stats');
  return response.data.data || response.data;
};
export const fetchUpcomingDeadlines = async () => {
  const response = await axiosInstance.get('/applications/upcoming-deadlines');
  return response.data.data || response.data.upcomingDeadlines || [];
};
export const fetchDueFollowups = async () => {
  const response = await axiosInstance.get('/applications/due-followups');
  return response.data.data || response.data.dueFollowups || [];
};
