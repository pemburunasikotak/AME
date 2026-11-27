import { API_BASE_URL } from '../services/apiClient.js';

let cachedIntegratedDoc = null;

export async function buildIntegratedDocument() {
  if (cachedIntegratedDoc) return cachedIntegratedDoc;

  const res = await fetch(`${API_BASE_URL}/engines/integrated/document`);
  if (!res.ok) {
    throw new Error(`Failed to fetch integrated calculation document from backend (${res.status})`);
  }
  const data = await res.json();
  cachedIntegratedDoc = data.html;
  return cachedIntegratedDoc;
}
