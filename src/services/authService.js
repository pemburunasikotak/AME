import {
  apiRequest,
  getStoredSession,
  setStoredSession,
  clearStoredSession
} from './apiClient';

/**
 * ARUS Authentication & Profile Service
 * Consumes Express + MySQL REST API (/api/v1/auth/*)
 */
export const authService = {
  getCurrentUser() {
    return getStoredSession();
  },

  getToken() {
    return getStoredSession()?.token || null;
  },

  async register({ email, password, name, company = '', phone = '', role = 'Naval Architect / Marine Engineer' }, remember = true) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: String(email || '').trim().toLowerCase(),
        password,
        name,
        company,
        phone,
        role
      })
    });
    setStoredSession(data.user, remember);
    return data.user;
  },

  async login(credentials, remember = true) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: String(credentials.email || credentials.username || '').trim().toLowerCase(),
        password: credentials.password
      })
    });
    setStoredSession(data.user, remember);
    return data.user;
  },

  async getProfile() {
    const current = getStoredSession();
    if (!current?.token) return null;
    const data = await apiRequest('/auth/me');
    const merged = { ...data.user, token: current.token };
    setStoredSession(merged, Boolean(localStorage.getItem('arus_auth_session')));
    return merged;
  },

  async updateProfile({ name, role, company, phone }) {
    const current = getStoredSession();
    if (!current?.token) throw new Error('Sesi tidak ditemukan. Silakan login ulang.');
    const data = await apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({ name, role, company, phone })
    });
    const merged = { ...data.user, token: current.token };
    setStoredSession(merged, Boolean(localStorage.getItem('arus_auth_session')));
    return merged;
  },

  logout() {
    clearStoredSession();
  }
};

export default authService;
