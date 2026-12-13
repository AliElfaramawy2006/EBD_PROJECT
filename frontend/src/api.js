// Shared helpers for talking to the Nema backend
export const API_BASE = 'http://localhost:3000/api';

export async function apiRequest(path, { token, method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the Nema server. Make sure the backend is running on port 3000.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const CATEGORY_LABELS = {
  BAKERY: 'Bakery',
  CAFE: 'Cafe',
  SUPERMARKET: 'Supermarket',
  OTHER: 'Other',
};

export const FOOD_CATEGORIES = ['Bakery', 'Meals', 'Desserts', 'Groceries', 'Drinks', 'Mixed'];

export const formatDeadline = (date) =>
  new Date(date).toLocaleString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export const orderCode = (id = '') => id.slice(-5).toUpperCase();
