import { apiRequest } from './apiClient';

/**
 * ARUS Calculation, History, Projects, Catalog & Contact Service
 * Consumes all endpoints from Backend REST API.
 */
export const calculationService = {
  // History
  async getHistory() {
    const data = await apiRequest('/history');
    return data?.items || [];
  },

  async saveCalculation(payload) {
    return apiRequest('/history', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async deleteHistory(id) {
    return apiRequest(`/history/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Integrated Projects
  async getProjects() {
    const data = await apiRequest('/projects');
    return data?.items || [];
  },

  async saveProject(project) {
    return apiRequest('/projects', {
      method: 'POST',
      body: JSON.stringify(project)
    });
  },

  async deleteProject(id) {
    return apiRequest(`/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Engine Catalog
  async getEngineCatalog(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/catalog/engines${qs ? `?${qs}` : ''}`);
  },

  // Server-side Calculations
  async calculateSfoc(payload) {
    return apiRequest('/calculate/sfoc', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async calculateCavitation(payload) {
    return apiRequest('/calculate/cavitation', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async calculateResistanceBase(payload) {
    return apiRequest('/calculate/resistance-base', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async calculatePropulsion(payload) {
    return apiRequest('/calculate/propulsion', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Payments & QRIS
  async getPayments() {
    return apiRequest('/payments');
  },

  async createQrisPayment(payload) {
    return apiRequest('/payments/qris', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async confirmPayment(id) {
    return apiRequest(`/payments/${encodeURIComponent(id)}/confirm`, {
      method: 'POST'
    });
  },

  async getInvoice(id) {
    return apiRequest(`/payments/${encodeURIComponent(id)}/invoice`, {
      method: 'GET'
    });
  },

  // Contact Inquiry
  async sendContactMessage(payload) {
    return apiRequest('/contact', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
};

export default calculationService;
