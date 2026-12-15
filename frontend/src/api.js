import axios from 'axios';

export default axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV
    ? 'http://127.0.0.1:5000'
    : 'https://simple-task-manager-backend.onrender.com'),
  timeout: 15000
});
