/**
 * API Service
 * Axios configuration and API endpoints
 */

import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        // Add auth token if available
        const token = localStorage.getItem('ghosttap-token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle common errors
        if (error.response?.status === 401) {
            localStorage.removeItem('ghosttap-token');
            // Redirect to login if needed
        }
        return Promise.reject(error);
    }
);

// API Endpoints
export const apiService = {
    // Health Check
    healthCheck: () => api.get('/health'),

    // Predictions
    predict: (transaction) => api.post('/api/v1/predict', transaction),
    predictBatch: (transactions) => api.post('/api/v1/predict/batch', transactions),
    getPredictionStats: () => api.get('/api/v1/predict/stats'),

    // CSV Upload
    uploadCSV: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/api/v1/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },

    // Parse CSV on client side
    parseCSV: (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const text = e.target.result;
                    const lines = text.split('\n').filter(line => line.trim());
                    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

                    const transactions = lines.slice(1).map((line, idx) => {
                        const values = line.split(',').map(v => v.trim());
                        const tx = {};
                        headers.forEach((header, i) => {
                            tx[header] = values[i];
                        });

                        return {
                            card_id: tx.card_id || tx.cardid || `CARD_${idx}`,
                            latitude: parseFloat(tx.latitude || tx.lat || 0),
                            longitude: parseFloat(tx.longitude || tx.lng || tx.lon || 0),
                            timestamp: tx.timestamp || new Date().toISOString(),
                            amount: parseFloat(tx.amount || 0),
                            merchant_id: tx.merchant_id || tx.merchantid,
                            merchant_category: tx.merchant_category || tx.category,
                        };
                    });

                    resolve(transactions);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    },
};

export default api;
