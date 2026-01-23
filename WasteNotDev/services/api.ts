// services/api.ts
// Base Axios configuration for API calls

import axios, { AxiosRequestConfig } from 'axios';

// This is my laptop's ip address - for working with the android tablet
const API_BASE_URL = 'http://192.168.68.59:8000';

const config: AxiosRequestConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

export const api = axios.create(config);

