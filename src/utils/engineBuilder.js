import { API_BASE_URL } from '../services/apiClient.js';

const ENGINE_META = {
  resistance: { id: 'resistance', work: 'Ship Resistance' },
  'model-test': { id: 'model-test', work: 'Model Test Extrapolation' },
  performance: { id: 'performance', work: 'Propeller Performance' },
  selection: { id: 'selection', work: 'Propeller Selection' },
  geometry: { id: 'geometry', work: 'Propeller CAD Geometry' },
  interaction: { id: 'interaction', work: 'Propulsion Interaction' },
  'interaction-grouped': { id: 'interaction-grouped', work: 'Propulsion Interaction' }
};

let cachedCadViewerHtml = '';
const docCache = new Map();

async function ensureCadViewerDocLoaded() {
  if (cachedCadViewerHtml) return cachedCadViewerHtml;
  const res = await fetch(`${API_BASE_URL}/engines/cad-viewer/document`);
  if (!res.ok) {
    throw new Error(`Failed to fetch CAD viewer from backend (${res.status})`);
  }
  const data = await res.json();
  cachedCadViewerHtml = data.html || '';
  return cachedCadViewerHtml;
}

export function getCadNativeViewerDoc() {
  return cachedCadViewerHtml;
}

if (typeof window !== 'undefined') {
  window.__ARUS_CAD_NATIVE_VIEWER_DOC__ = getCadNativeViewerDoc;
}

export async function buildEngineDocument(engineId) {
  if (engineId === 'performance' || engineId === 'selection') {
    await ensureCadViewerDocLoaded();
  }

  let rawDoc = docCache.get(engineId);
  if (!rawDoc) {
    const res = await fetch(`${API_BASE_URL}/engines/${encodeURIComponent(engineId)}/document`);
    if (!res.ok) {
      throw new Error(`Failed to fetch calculation engine '${engineId}' from backend (${res.status})`);
    }
    rawDoc = await res.json();
    docCache.set(engineId, rawDoc);
  }

  return rawDoc.html;
}

export function getEngineMetadata(engineId) {
  return ENGINE_META[engineId] || { id: engineId, work: engineId };
}

export function getAllEngines() {
  return Object.values(ENGINE_META);
}
