/* ============================================================
   API.JS — Fetch Wrapper for Backend Communication
   Base URL: http://localhost:4000/api
   ============================================================ */

const API_BASE = 'http://localhost:4000/api';
const UPLOADS_BASE = 'http://localhost:4000';

/** Returns stored JWT token or null */
function getToken() {
  return localStorage.getItem('token');
}

/** Returns stored user object or null */
function getUser() {
  const data = localStorage.getItem('user');
  return data ? JSON.parse(data) : null;
}

/** Stores token and user in localStorage */
function saveAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

/** Clears auth data */
function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

/** Checks if user is logged in */
function isLoggedIn() {
  return !!getToken();
}

/** Checks if user is admin */
function isAdmin() {
  const user = getUser();
  return user?.role === 'ADMIN';
}

/**
 * Generic fetch wrapper with auth header and error handling.
 * @param {string} endpoint — relative path (e.g. '/products')
 * @param {object} options — fetch options
 * @returns {Promise<object>}
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = options.headers || {};

  // Add auth header if token exists and not explicitly skipped
  const token = getToken();
  if (token && !options.skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Add Content-Type for JSON bodies (skip for FormData)
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    if (typeof options.body !== 'string') {
      options.body = JSON.stringify(options.body);
    }
  }

  try {
    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    if (!response.ok) {
      throw { status: response.status, message: data.error || 'Error desconocido', data };
    }

    return data;
  } catch (error) {
    if (error.status) throw error; // Re-throw API errors
    // Network / parse errors
    throw { status: 0, message: 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:4000' };
  }
}

/* ── Auth Endpoints ─────────────────────────────────────── */

async function apiRegister(userData) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: userData,
    skipAuth: true,
  });
}

async function apiLogin(credentials) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: credentials,
    skipAuth: true,
  });
  if (data.token && data.user) {
    saveAuth(data.token, data.user);
  }
  return data;
}

function apiLogout() {
  clearAuth();
}

/* ── Product Endpoints (Public) ─────────────────────────── */

async function apiGetProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.category) query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.minPrice) query.set('minPrice', params.minPrice);
  if (params.maxPrice) query.set('maxPrice', params.maxPrice);
  const qs = query.toString();
  return apiFetch(`/products${qs ? '?' + qs : ''}`, { skipAuth: true });
}

async function apiGetProduct(id) {
  return apiFetch(`/products/${id}`, { skipAuth: true });
}

/* ── Admin Product Endpoints ────────────────────────────── */

async function apiCreateProduct(formData) {
  return apiFetch('/admin/products', {
    method: 'POST',
    body: formData, // FormData (multipart)
  });
}

async function apiUpdateProduct(id, formData) {
  return apiFetch(`/admin/products/${id}`, {
    method: 'PUT',
    body: formData,
  });
}

async function apiDeleteProduct(id) {
  return apiFetch(`/admin/products/${id}`, {
    method: 'DELETE',
  });
}

/* ── Reservation Endpoints ──────────────────────────────── */

async function apiCreateReservation(data) {
  return apiFetch('/reservations', {
    method: 'POST',
    body: data,
  });
}

async function apiGetMyReservations() {
  return apiFetch('/reservations');
}

async function apiCancelReservation(id) {
  return apiFetch(`/reservations/${id}/cancel`, {
    method: 'PATCH',
  });
}

/* ── Admin Reservations ─────────────────────────────────── */

async function apiGetAllReservations() {
  return apiFetch('/admin/reservations');
}

/* ── Image URL Helper ───────────────────────────────────── */

function getImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http')) return imageUrl;
  return `${UPLOADS_BASE}${imageUrl}`;
}

/* ── Toast Notification ─────────────────────────────────── */

function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${icons[type] || icons.info}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Auto-remove after animation ends
  setTimeout(() => {
    toast.remove();
  }, 4000);
}
