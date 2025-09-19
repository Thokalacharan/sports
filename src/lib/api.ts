import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for session cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login or handle unauthorized access
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export interface UserProfile {
  id: string;
  email: string;
  role: 'admin' | 'player' | 'publisher';
  fullName: string;
}

export interface Sport {
  _id: string;
  name: string;
  description: string;
  maxPlayers: number;
  createdAt: string;
  createdBy: {
    _id: string;
    fullName: string;
    email: string;
  };
}

export interface Session {
  _id: string;
  sport: {
    _id: string;
    name: string;
    description: string;
  };
  sportName: string;
  scheduledDate: string;
  scheduledTime: string;
  location: string;
  maxPlayers: number;
  currentPlayers: number;
  participants: Array<{
    _id: string;
    fullName: string;
    email: string;
  }>;
  status: 'open' | 'full' | 'cancelled';
  cancellationReason?: string;
  cancelledAt?: string;
  isJoined: boolean;
  createdAt: string;
  createdBy: {
    _id: string;
    fullName: string;
    email: string;
  };
}

// Auth API
export const authAPI = {
  register: async (userData: {
    email: string;
    password: string;
    fullName: string;
    role: 'admin' | 'player' | 'publisher';
  }) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Sports API
export const sportsAPI = {
  getAll: async (): Promise<Sport[]> => {
    const response = await api.get('/sports');
    return response.data;
  },

  getById: async (id: string): Promise<Sport> => {
    const response = await api.get(`/sports/${id}`);
    return response.data;
  },

  create: async (sportData: {
    name: string;
    description: string;
    maxPlayers: number;
  }): Promise<Sport> => {
    const response = await api.post('/sports', sportData);
    return response.data;
  },

  update: async (id: string, sportData: Partial<Sport>): Promise<Sport> => {
    const response = await api.put(`/sports/${id}`, sportData);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/sports/${id}`);
    return response.data;
  },
};

// Sessions API
export const sessionsAPI = {
  getAll: async (): Promise<Session[]> => {
    const response = await api.get('/sessions');
    return response.data;
  },

  getById: async (id: string): Promise<Session> => {
    const response = await api.get(`/sessions/${id}`);
    return response.data;
  },

  create: async (sessionData: {
    sportId: string;
    scheduledDate: string;
    scheduledTime: string;
    location: string;
  }): Promise<Session> => {
    const response = await api.post('/sessions', sessionData);
    return response.data;
  },

  join: async (id: string): Promise<Session> => {
    const response = await api.post(`/sessions/${id}/join`);
    return response.data;
  },

  leave: async (id: string): Promise<Session> => {
    const response = await api.post(`/sessions/${id}/leave`);
    return response.data;
  },

  update: async (id: string, sessionData: Partial<Session>): Promise<Session> => {
    const response = await api.put(`/sessions/${id}`, sessionData);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/sessions/${id}`);
    return response.data;
  },

  cancel: async (id: string, reason: string) => {
    const response = await api.post(`/sessions/${id}/cancel`, { reason });
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (userData: {
    fullName?: string;
    email?: string;
  }): Promise<UserProfile> => {
    const response = await api.put('/users/profile', userData);
    return response.data;
  },

  getAll: async (): Promise<UserProfile[]> => {
    const response = await api.get('/users');
    return response.data;
  },

  updateRole: async (id: string, role: string): Promise<UserProfile> => {
    const response = await api.put(`/users/${id}/role`, { role });
    return response.data;
  },
};

// Reports API
export const reportsAPI = {
  getSessionReports: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/reports/sessions?${params.toString()}`);
    return response.data;
  },

  getUserReports: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/reports/users?${params.toString()}`);
    return response.data;
  },
};

export default api;