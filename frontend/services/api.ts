import axios from 'axios';

// Use environment variable for API URL (set in .env.production or .env.development)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const API = axios.create({ 
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor to add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// AI Job Processing API functions
export const aiJobAPI = {
  // Preview job from URL before posting
  previewJobFromUrl: (url: string) => 
    API.post('/admin/jobs/ai-preview', { url }),
  
  // Process and post job from URL
  processJobFromUrl: (url: string) => 
    API.post('/admin/jobs/ai-process', { url }),

  // Process job from pasted content
  processJobFromContent: (content: string, company: string, applyUrl: string) =>
    API.post('/admin/jobs/ai-content', { content, company, applyUrl })
};

export default API;