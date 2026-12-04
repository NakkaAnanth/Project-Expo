const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'expo_auth_token';

export class ApiError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const getStoredToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);
export const setStoredToken = (token) => localStorage.setItem(TOKEN_STORAGE_KEY, token);
export const clearStoredToken = () => localStorage.removeItem(TOKEN_STORAGE_KEY);

export async function apiRequest(
  endpoint,
  { method = 'GET', body = null, isFormData = false, token = getStoredToken() } = {}
) {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Check that the backend API is running and accessible.',
      0
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
      data?.details || null
    );
  }

  return data;
}

export async function downloadProtectedFile(fileId, originalName = 'document') {
  const token = getStoredToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/files/${fileId}/download`, {
      method: 'GET',
      headers,
    });
  } catch {
    throw new ApiError('Network error while downloading file.', 0);
  }

  if (!response.ok) {
    let message = 'Failed to download file.';
    try {
      const errJson = await response.json();
      message = errJson.message || message;
    } catch {
      // Ignore parse error on non-JSON download failures
    }
    throw new ApiError(message, response.status);
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = originalName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (payload) =>
    apiRequest('/auth/profile', { method: 'PUT', body: payload }),
};

export const projectApi = {
  listPublic: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/projects${query ? `?${query}` : ''}`);
  },
  listMine: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    ).toString();
    return apiRequest(`/projects/my-projects${query ? `?${query}` : ''}`);
  },
  getById: (id) => apiRequest(`/projects/${id}`),
  create: (formData) =>
    apiRequest('/projects', { method: 'POST', body: formData, isFormData: true }),
  update: (id, payload, isFormData = false) =>
    apiRequest(`/projects/${id}`, { method: 'PUT', body: payload, isFormData }),
  uploadFiles: (id, formData) =>
    apiRequest(`/projects/${id}/files`, {
      method: 'POST',
      body: formData,
      isFormData: true,
    }),
  deleteFile: (projectId, fileId) =>
    apiRequest(`/projects/${projectId}/files/${fileId}`, { method: 'DELETE' }),
  remove: (id) => apiRequest(`/projects/${id}`, { method: 'DELETE' }),
};

export const teamApi = {
  listMine: () => apiRequest('/teams/my-teams'),
  listAvailable: () => apiRequest('/teams/available'),
  listStudents: () => apiRequest('/teams/students'),
  create: (payload) => apiRequest('/teams', { method: 'POST', body: payload }),
  join: (teamId) => apiRequest('/teams/join', { method: 'POST', body: { teamId } }),
  addMember: (teamId, email) =>
    apiRequest(`/teams/${teamId}/members`, { method: 'POST', body: { email } }),
};

export const studentApi = {
  dashboard: () => apiRequest('/student/dashboard'),
};

export const mentorApi = {
  dashboard: () => apiRequest('/mentor/dashboard'),
  assignedProjects: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)
    ).toString();
    return apiRequest(`/mentor/assigned-projects${query ? `?${query}` : ''}`);
  },
  submitFeedback: (projectId, payload) =>
    apiRequest(`/mentor/projects/${projectId}/feedback`, {
      method: 'POST',
      body: payload,
    }),
  updateStatus: (projectId, status) =>
    apiRequest(`/mentor/projects/${projectId}/status`, {
      method: 'PUT',
      body: { status },
    }),
  evaluateProject: (projectId, payload) =>
    apiRequest(`/mentor/projects/${projectId}/evaluate`, {
      method: 'POST',
      body: payload,
    }),
  reviews: () => apiRequest('/mentor/reviews'),
  evaluations: () => apiRequest('/mentor/evaluations'),
};

export const adminApi = {
  dashboard: () => apiRequest('/admin/dashboard'),
  users: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)
    ).toString();
    return apiRequest(`/admin/users${query ? `?${query}` : ''}`);
  },
  updateUserRole: (userId, payload) =>
    apiRequest(`/admin/users/${userId}/role`, { method: 'PUT', body: payload }),
  mentors: () => apiRequest('/admin/mentors'),
  assignMentor: (payload) =>
    apiRequest('/admin/assign-mentor', { method: 'POST', body: payload }),
  projects: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined)
    ).toString();
    return apiRequest(`/admin/projects${query ? `?${query}` : ''}`);
  },
  publishProject: (projectId, payload) =>
    apiRequest(`/admin/projects/${projectId}/publish`, {
      method: 'PUT',
      body: payload,
    }),
  updateProjectStatus: (projectId, payload) =>
    apiRequest(`/admin/projects/${projectId}/status`, {
      method: 'PUT',
      body: payload,
    }),
  reports: () => apiRequest('/admin/reports'),
};

export const categoryApi = {
  list: () => apiRequest('/categories'),
  create: (payload) => apiRequest('/categories', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/categories/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/categories/${id}`, { method: 'DELETE' }),
};

export const scheduleApi = {
  list: () => apiRequest('/schedules'),
  save: (payload) => apiRequest('/schedules', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/schedules/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/schedules/${id}`, { method: 'DELETE' }),
};

export const notificationApi = {
  list: () => apiRequest('/notifications'),
  markRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => apiRequest('/notifications/read-all', { method: 'PUT' }),
};
