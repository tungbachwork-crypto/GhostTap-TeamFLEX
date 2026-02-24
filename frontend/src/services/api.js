import axios from 'axios'

// TODO: Setup Axios instance with base URL and interceptors
// TODO: Add request/response interceptors for error handling
// TODO: Add authentication headers if needed

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// TODO: Add request interceptor
// api.interceptors.request.use(
//   (config) => {
//     // Add auth token if available
//     return config
//   },
//   (error) => {
//     return Promise.reject(error)
//   }
// )

// TODO: Add response interceptor
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // Handle errors globally
//     return Promise.reject(error)
//   }
// )

// API Methods
export const fraudAPI = {
    // TODO: Implement predict single transaction
    predictTransaction: async (transaction) => {
        // return api.post('/predict/', transaction)
        throw new Error('predictTransaction not implemented')
    },

    // TODO: Implement batch prediction
    predictBatch: async (transactions) => {
        // return api.post('/predict/batch', transactions)
        throw new Error('predictBatch not implemented')
    },

    // TODO: Implement get transaction history
    getTransactionHistory: async (userId, limit = 100) => {
        // return api.get(`/transactions/${userId}?limit=${limit}`)
        throw new Error('getTransactionHistory not implemented')
    },

    // TODO: Implement get alerts
    getAlerts: async () => {
        // return api.get('/alerts')
        throw new Error('getAlerts not implemented')
    },
}

export default api
