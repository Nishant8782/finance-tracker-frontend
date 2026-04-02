import { API_BASE_URL } from '../config';

// ─── Helper: get auth headers ──────────────────────────────────────────────
const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

// ─── Generic fetch wrapper ─────────────────────────────────────────────────
const request = async (url, options = {}) => {
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTH API
// ─────────────────────────────────────────────────────────────────────────────

export const authAPI = {
  signup: (name, email, password) =>
    request(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    }),

  verifyOtp: (email, otp) =>
    request(`${API_BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    }),

  resendOtp: (email) =>
    request(`${API_BASE_URL}/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }),

  login: (email, password) =>
    request(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  getProfile: (token) =>
    request(`${API_BASE_URL}/auth/profile`, {
      headers: authHeaders(token),
    }),

  updateBudget: (token, budget) =>
    request(`${API_BASE_URL}/auth/budget`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ budget }),
    }),
};

// ─────────────────────────────────────────────────────────────────────────────
// EXPENSE API
// ─────────────────────────────────────────────────────────────────────────────

export const expenseAPI = {
  add: (token, data) =>
    request(`${API_BASE_URL}/expenses`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),

  edit: (token, id, data) =>
    request(`${API_BASE_URL}/expenses/${id}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    }),

  delete: (token, id) =>
    request(`${API_BASE_URL}/expenses/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  getByDate: (token, date) =>
    request(`${API_BASE_URL}/expenses/by-date?date=${date}`, {
      headers: authHeaders(token),
    }),

  getSummary: (token, type) =>
    request(`${API_BASE_URL}/expenses/summary?type=${type}`, {
      headers: authHeaders(token),
    }),

  getRange: (token, fromDate, toDate) =>
    request(
      `${API_BASE_URL}/expenses/range?fromDate=${fromDate}&toDate=${toDate}`,
      { headers: authHeaders(token) }
    ),

  getAll: (token, limit = 50, skip = 0) =>
    request(`${API_BASE_URL}/expenses?limit=${limit}&skip=${skip}`, {
      headers: authHeaders(token),
    }),
};
