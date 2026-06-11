import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

export const apiService = {
    checkUser: (name) => api.post('/check-user', { name }),
    registerUser: (userData) => api.post('/register-user', userData),
    askAI: (message, userId) => api.post('/ask-ai', { message, userId }),
    getConversations: (userId) => api.get(`/conversations/${userId}`),
};
