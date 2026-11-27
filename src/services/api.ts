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

// กันไม่ให้หลาย request ที่ 401 พร้อมกันยิง refresh ซ้อนกัน (จะทำให้ token ถูกใช้ซ้ำ)
let refreshPromise: Promise<string | null> | null = null;

const requestNewAccessToken = async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem('tako_refresh_token');
    if (!refreshToken) return null;

    try {
        const refreshed = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const newToken = refreshed.data?.token as string | undefined;
        if (!newToken) return null;

        localStorage.setItem('tako_token', newToken);
        if (refreshed.data?.refreshToken) {
            localStorage.setItem('tako_refresh_token', refreshed.data.refreshToken);
        }
        return newToken;
    } catch {
        return null;
    }
};

const refreshAccessToken = (): Promise<string | null> => {
    if (!refreshPromise) {
        refreshPromise = requestNewAccessToken().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const original = error.config;
        const status = error.response?.status;

        // access token หมดอายุ → ขอใหม่ด้วย refresh token แล้วยิง request เดิมซ้ำหนึ่งครั้ง
        const isAuthCall = typeof original?.url === 'string' &&
            (original.url.includes('/auth/login') || original.url.includes('/auth/refresh'));

        if (status === 401 && original && !original._retried && !isAuthCall) {
            original._retried = true;

            const newToken = await refreshAccessToken();
            if (newToken) {
                original.headers = original.headers || {};
                original.headers.Authorization = `Bearer ${newToken}`;
                return api(original);
            }

            localStorage.removeItem('tako_token');
            localStorage.removeItem('tako_refresh_token');
            window.dispatchEvent(new Event('auth:logout'));
        }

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
