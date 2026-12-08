import { apiClient } from './client.js';

export const queryKeys = {
  profile: ['profile'],
  profileHistory: ['profile-history'],
  internships: ['internships'],
  matches: ['matches'],
  applications: ['applications'],
  notifications: ['notifications'],
  analytics: ['analytics'],
  resumeVersions: ['resume-versions'],
  skillGap: (id) => ['skill-gap', id]
};

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((response) => response.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((response) => response.data),
  me: () => apiClient.get('/auth/me').then((response) => response.data)
};

export const profileApi = {
  get: () => apiClient.get('/profile').then((response) => response.data),
  history: () => apiClient.get('/profile/history').then((response) => response.data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return apiClient.post('/profile/upload-resume', formData).then((response) => response.data);
  },
  updatePreferences: (payload) => apiClient.patch('/profile/preferences', payload).then((response) => response.data)
};

export const internshipApi = {
  list: () => apiClient.get('/internships').then((response) => response.data),
  sync: () => apiClient.post('/internships/sync').then((response) => response.data)
};

export const matchApi = {
  list: () => apiClient.get('/matches').then((response) => response.data),
  generate: () => apiClient.post('/matches/generate').then((response) => response.data)
};

export const skillGapApi = {
  get: (id) => apiClient.get(`/skill-gaps/${encodeURIComponent(id)}`).then((response) => response.data)
};

export const materialApi = {
  list: () => apiClient.get('/application-materials').then((response) => response.data),
  generate: (internshipId) => apiClient.post('/application-materials/generate', { internshipId }).then((response) => response.data),
  approve: (resumeVersionId) => apiClient.post('/application-materials/approve', { resumeVersionId }).then((response) => response.data),
  downloadPdf: (id) => apiClient.get(`/application-materials/${encodeURIComponent(id)}/pdf`, { responseType: 'blob' }),
  openPdf: async (id) => {
    const response = await materialApi.downloadPdf(id);
    const url = URL.createObjectURL(response.data);
    const tab = window.open(url, '_blank', 'noopener,noreferrer');
    if (!tab) {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'careerpilot-resume.pdf';
      link.click();
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
};

export const applicationApi = {
  create: (payload) => apiClient.post('/applications', payload).then((response) => response.data),
  list: () => apiClient.get('/applications').then((response) => response.data),
  update: (id, payload) => apiClient.patch(`/applications/${encodeURIComponent(id)}`, payload).then((response) => response.data),
  remove: (id) => apiClient.delete(`/applications/${encodeURIComponent(id)}`).then((response) => response.data)
};

export const notificationApi = {
  list: () => apiClient.get('/notifications').then((response) => response.data),
  markRead: (id) => apiClient.patch(`/notifications/${encodeURIComponent(id)}/read`).then((response) => response.data)
};

export const analyticsApi = {
  get: () => apiClient.get('/analytics').then((response) => response.data)
};

export function errorMessage(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
}
