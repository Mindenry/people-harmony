import axios from 'axios';

// Get API URL from environment variable, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('tako_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        // Only log in development
        if (import.meta.env.DEV) {
            console.log('API Request:', config.method?.toUpperCase(), config.url, { 
                hasToken: !!token,
                baseURL: config.baseURL 
            });
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        console.error('API Error:', {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            message: error.response?.data?.message || error.message
        });
        return Promise.reject(error);
    }
);

export default api;
