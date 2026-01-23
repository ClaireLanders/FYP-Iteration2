import axios from 'axios';

// Using the explicit laptop LAN IP instead of local host so my tablet can reach the backend.
const BACKEND_URL = 'http://192.168.68.59:8000';

const api = axios.create({
  baseURL: BACKEND_URL,
  timeout: 15000,
});

export default api;