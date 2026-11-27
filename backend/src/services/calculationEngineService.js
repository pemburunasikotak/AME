import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const ASSETS_DIR = path.resolve(__dirname, '../engineAssets');

let cachedEngines = null;
let cachedIntegratedEngines = null;
let cachedCatalog = null;
let cachedExtraM = null;
let cachedPreliminaryMp = null;

let cachedThemeCss = null;
let cachedBridgeScript = null;
let cachedCadViewerHtml = null;
let cachedIntegratedHtml = null;
const cachedEngineDocs = new Map();

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf8'));
}

function readAsset(relPath) {
  return fs.readFileSync(path.join(ASSETS_DIR, relPath), 'utf8');
}

export function getEngines() {
  if (!cachedEngines) cachedEngines = readJson('arusEngines.json');
  return cachedEngines;
}

export function getEngineMetadataList() {
  return getEngines().map(({ id, work, title, description }) => ({
    id,
    work,
    title,
    description
  }));
}

export function getEngineThemeCss() {
  if (cachedThemeCss) return cachedThemeCss;
  cachedThemeCss = [
    readAsset('engineTheme/baseLayout.css'),
    readAsset('engineTheme/workflowStages.css'),
    readAsset('engineTheme/designSystem.css'),
    readAsset('engineTheme/moduleOverrides.css')
  ].join('\n\n');
  return cachedThemeCss;
}

export function getEngineBridgeScript() {
  if (cachedBridgeScript) return cachedBridgeScript;
  cachedBridgeScript = [
    readAsset('bridge/geometryTipBridge.js'),
    readAsset('bridge/presentationBridge.js'),
    readAsset('bridge/workflowBridge.js'),
    readAsset('bridge/appendageGuidanceBridge.js'),
    readAsset('bridge/propellerPreviewBridge.js'),
    readAsset('bridge/structuralLayoutBridge.js'),
    readAsset('bridge/nativeCadPreviewBridge.js'),
    readAsset('bridge/methodCardsBridge.js'),
    readAsset('bridge/fullscreenBridge.js')
  ].join('\n\n');
  return cachedBridgeScript;
}

export function getCadViewerDocument() {
  if (cachedCadViewerHtml) return cachedCadViewerHtml;
  const theme = getEngineThemeCss();
  const cadViewerCss = readAsset('cadViewer/cadViewer.css');
  const cadViewerBody = readAsset('cadViewer/cadViewerBody.html');
  const cadRhinoMacro = readAsset('cadViewer/cadRhinoMacro.js');
  const cadBridge = readAsset('cadViewer/cadBridge.js');
  const cadCameraOrbit = readAsset('cadViewer/cadCameraOrbit.js');
  const cadWasmBinary = readAsset('cadViewer/cadWasmBinary.js');
  const cadWasmKernel = readAsset('cadViewer/cadWasmKernel.js');
  const cad2dFallback = readAsset('cadViewer/cad2dFallback.js');
  const cadStudioMain = readAsset('cadViewer/cadStudioMain.js');
  const cadViewCube = readAsset('cadViewer/cadViewCube.js');
  const cadMiniConfig = readAsset('cadViewer/cadMiniConfig.js');

  cachedCadViewerHtml = `<!doctype html>
<html lang="en" data-arus-module="geometry">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#101b2c">
  <title>ARUS | 3D CAD Viewer</title>
  <style id="arus-shared-theme">${theme}</style>
  <style id="arus-cad-viewer-styles">${cadViewerCss}</style>
  <script>${cadRhinoMacro}</script>
  <script>${cadBridge}</script>
  <script id="arus-shared-camera-orbit-v139">${cadCameraOrbit}</script>
</head>
<body>
  ${cadViewerBody}
  <script>${cadWasmBinary}</script>
  <script>${cadWasmKernel}</script>
  <script>${cad2dFallback}</script>
  <script>${cadStudioMain}</script>
  <script>${cadViewCube}</script>
  <script id="arus-v149-mini-config">${cadMiniConfig}</script>
</body>
</html>`;

  return cachedCadViewerHtml;
}

function patchGeometryView(html) {
  const replacement = `
  const CAMERA={iso:[2.35619449,-0.61547971],reverse:[-0.78539816,0.61547971],front:[0,Math.PI/2],rear:[0,-Math.PI/2],top:[Math.PI,0],bottom:[0,0],right:[Math.PI/2,0],left:[-Math.PI/2,0]};
  function setCamera(name,r=renderer){if(!r)return;let val=CAMERA[name]||CAMERA.iso;r.yaw=val[0];r.pitch=val[1];r.render();}
`;
  return html.replace('const CAMERA={iso:[2.35619449,-0.61547971]};', replacement);
}

export function decodeEngineDocument(engineId) {
  if (cachedEngineDocs.has(engineId)) {
    return cachedEngineDocs.get(engineId);
  }

  const engine = getEngines().find((item) => item.id === engineId);
  if (!engine) return null;

  let html = Buffer.from(engine.base64, 'base64').toString('utf8');

  for (const patch of engine.presentationPatches || []) {
    if (patch.before && patch.after) {
      html = html.split(patch.before).join(patch.after);
    }
  }

  if (engine.id === 'geometry' && !html.includes('arus-inventor-nav-style')) {
    html = patchGeometryView(html);
  }

  const cadFallbackScript = `
  <script>
    if (!window.__ARUS_CAD_NATIVE_VIEWER_DOC__ && window.parent && window.parent.__ARUS_CAD_NATIVE_VIEWER_DOC__) {
      window.__ARUS_CAD_NATIVE_VIEWER_DOC__ = window.parent.__ARUS_CAD_NATIVE_VIEWER_DOC__;
    }
  </script>
  `;

  const theme = getEngineThemeCss();
  const bridge = getEngineBridgeScript();
  const injected = `<style id="arus-shared-theme">${theme}</style><script>${bridge}</script>${cadFallbackScript}`;

  const assembled = html
    .replace(/<html\b([^>]*)>/i, (_, attributes) => `<html${attributes} data-arus-module="${engine.id}">`)
    .replace(/<\/head>/i, () => `${injected}</head>`);

  const result = {
    id: engine.id,
    work: engine.work,
    html: assembled
  };
  cachedEngineDocs.set(engineId, result);
  return result;
}

export function getIntegratedBundle() {
  if (!cachedIntegratedEngines) cachedIntegratedEngines = readJson('integrated-engines.json');
  if (!cachedCatalog) cachedCatalog = readJson('ig-engine-catalog.json');
  if (!cachedExtraM) cachedExtraM = readJson('ig-extra-m.json');
  if (!cachedPreliminaryMp) cachedPreliminaryMp = readJson('ig-preliminary-mp.json');

  return {
    arusEngines: cachedIntegratedEngines,
    engineCatalog: cachedCatalog,
    extraM: cachedExtraM,
    preliminaryMp: cachedPreliminaryMp
  };
}

export function getIntegratedDocument() {
  if (cachedIntegratedHtml) return cachedIntegratedHtml;

  const bundle = getIntegratedBundle();
  const igBodyRaw = readAsset('integrated/igBody.html');
  const igStylesRaw = readAsset('integrated/integratedStyles.css');
  const integratedScript = [
    "(function(){'use strict';",
    readAsset('integrated/modules/igStorage.js'),
    readAsset('integrated/modules/igResistanceAndPowertrain.js'),
    readAsset('integrated/modules/igPropellerSelection.js'),
    readAsset('integrated/modules/igCurvesAndEngineCatalog.js'),
    readAsset('integrated/modules/igChartsAndSimulation.js'),
    readAsset('integrated/modules/igEngineEvaluationAndDesign.js'),
    '})();'
  ].join('\n\n');

  cachedIntegratedHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta content="width=device-width,initial-scale=1" name="viewport"/>
  <title>Integrated Calculation</title>
  <style>
    ${igStylesRaw}
    .sidebar.app-sidebar,
    .topbar.app-header,
    .skip-link,
    .mobile-bottom-nav {
      display: none !important;
    }
    .workspace-shell, .main-column {
      display: block !important;
      margin: 0 !important;
      padding: 0 !important;
      min-height: auto !important;
      width: 100% !important;
    }
    #dedicated-main {
      padding: 10px 18px 40px !important;
      max-width: 1540px !important;
      margin: 0 auto !important;
    }
  </style>
</head>
<body>
  ${igBodyRaw}

  <script id="arus-engines" type="application/json">${JSON.stringify(bundle.arusEngines)}</script>
  <script id="ig-extra-m" type="application/json">${JSON.stringify(bundle.extraM)}</script>
  <script id="ig-preliminary-mp" type="application/json">${JSON.stringify(bundle.preliminaryMp)}</script>
  <script id="ig-engine-catalog" type="application/json">${JSON.stringify(bundle.engineCatalog)}</script>
  <script>${integratedScript}</script>
</body>
</html>`;

  return cachedIntegratedHtml;
}

/**
 * Server-side Marine Engineering Calculation: SFOC Estimation
 */
export function calculateSfoc({ engineId, loadFraction = 0.85 }) {
  if (!cachedCatalog) cachedCatalog = readJson('ig-engine-catalog.json');
  const sfocRows = (cachedCatalog.sfoc || []).filter((r) => r.id === engineId);
  const loadPct = Math.max(0.1, Math.min(1.1, Number(loadFraction) || 0.85)) * 100;

  if (sfocRows.length > 0) {
    const sorted = [...sfocRows].sort((a, b) => Math.abs(a.loadPct - loadPct) - Math.abs(b.loadPct - loadPct));
    const exact = sorted[0];
    return {
      source: 'catalog',
      sfocGPerKwh: Number(exact.sfoc || 195),
      loadPct: Number(exact.loadPct || loadPct)
    };
  }

  const x = loadPct / 100;
  const baseSfoc = 195;
  const estimated = baseSfoc * (1 + 0.18 * Math.pow(x - 0.85, 2));
  return {
    source: 'empirical_curve',
    sfocGPerKwh: Number(estimated.toFixed(2)),
    loadPct: Number(loadPct.toFixed(1))
  };
}

/**
 * Server-side Marine Engineering Calculation: Cavitation Check (Burrill & Keller)
 */
export function calculateCavitation({
  thrustN,
  diameterM,
  depthM = 3.0,
  p0 = 101325,
  pv = 2338,
  rho = 1025,
  vaMs = 6.0,
  ear = 0.55,
  z = 4,
  rpm = 300
}) {
  const T = Number(thrustN);
  const D = Number(diameterM);
  const n = Number(rpm) / 60;
  const g = 9.81;

  if (!(T > 0 && D > 0 && n > 0)) {
    throw new Error('thrustN, diameterM, and rpm must be positive numbers');
  }

  const pStatic = Number(p0) + Number(rho) * g * Number(depthM) - Number(pv);
  const tipSpeed = Math.PI * D * n;
  const vRel07 = Math.hypot(Number(vaMs), 0.7 * tipSpeed);
  const q07 = 0.5 * Number(rho) * vRel07 * vRel07;
  const sigma07 = pStatic / q07;

  const ad = (Math.PI * D * D) / 4;
  const ap = ad * Number(ear) * (1.067 - 0.229 * 1.0);
  const tauC = T / (q07 * ap);
  const burrill5Limit = 0.28 * Math.pow(Math.max(0.01, sigma07), 0.55);

  const kFactor = Number(z) <= 3 ? 0.2 : 0.1;
  const kellerMinEar = ((1.3 + 0.3 * Number(z)) * T) / (pStatic * D * D) + kFactor;

  return {
    sigma07: Number(sigma07.toFixed(4)),
    tauC: Number(tauC.toFixed(4)),
    burrill5Limit: Number(burrill5Limit.toFixed(4)),
    burrillPass: tauC <= burrill5Limit,
    kellerMinEar: Number(kellerMinEar.toFixed(4)),
    kellerPass: Number(ear) >= kellerMinEar
  };
}

/**
 * Server-side Marine Engineering Calculation: Basic Hydrostatics & ITTC-57 Friction
 */
export function calculateResistanceBase({
  lwlM,
  beamM,
  draftM,
  cb = 0.65,
  speedKnots = 12,
  rho = 1025,
  nu = 1.19e-6
}) {
  const L = Number(lwlM);
  const B = Number(beamM);
  const T = Number(draftM);
  const V = Number(speedKnots) * 0.514444;
  const g = 9.81;

  if (!(L > 0 && B > 0 && T > 0 && V > 0)) {
    throw new Error('lwlM, beamM, draftM, and speedKnots must be positive');
  }

  const displacementM3 = L * B * T * Number(cb);
  const wettedSurfaceM2 = L * (2 * T + B) * Math.sqrt(Number(cb)) * (0.453 + 0.4425 * Number(cb) - 0.2862 * Number(cb));
  const froudeNumber = V / Math.sqrt(g * L);
  const reynoldsNumber = (V * L) / Number(nu);
  const cfIttc57 = 0.075 / Math.pow(Math.log10(reynoldsNumber) - 2, 2);
  const rfN = 0.5 * Number(rho) * V * V * wettedSurfaceM2 * cfIttc57;

  return {
    speedMs: Number(V.toFixed(4)),
    displacementM3: Number(displacementM3.toFixed(2)),
    wettedSurfaceM2: Number(wettedSurfaceM2.toFixed(2)),
    froudeNumber: Number(froudeNumber.toFixed(4)),
    reynoldsNumber: Math.round(reynoldsNumber),
    cfIttc57: Number(cfIttc57.toFixed(6)),
    frictionalResistanceN: Number(rfN.toFixed(2))
  };
}

/**
 * Server-side Marine Engineering Calculation: Propulsion Interaction (Wake & Thrust Deduction)
 * Using Taylor / Holtrop empirical estimates for single & twin screw vessels.
 */
export function calculatePropulsionInteraction({
  cb = 0.65,
  propellerCount = 1
}) {
  const blockCoeff = Math.min(0.9, Math.max(0.35, Number(cb) || 0.65));
  const zProp = Number(propellerCount) >= 2 ? 2 : 1;

  // Taylor wake fraction estimate
  const wakeTaylor = zProp === 1
    ? 0.5 * blockCoeff - 0.05
    : 0.55 * blockCoeff - 0.2;

  // Empirical thrust deduction estimate
  const thrustDeduction = zProp === 1
    ? 0.6 * wakeTaylor
    : 0.7 * wakeTaylor + 0.06;

  const w = Math.max(0.02, Math.min(0.55, wakeTaylor));
  const t = Math.max(0.02, Math.min(0.45, thrustDeduction));
  const hullEfficiency = (1 - t) / (1 - w);

  return {
    propellerCount: zProp,
    cb: Number(blockCoeff.toFixed(4)),
    wakeFractionW: Number(w.toFixed(4)),
    thrustDeductionT: Number(t.toFixed(4)),
    hullEfficiencyEtaH: Number(hullEfficiency.toFixed(4))
  };
}
