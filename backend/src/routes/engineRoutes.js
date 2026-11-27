import { Router } from 'express';
import {
  getEngineMetadataList,
  decodeEngineDocument,
  getIntegratedBundle,
  getIntegratedDocument,
  getCadViewerDocument
} from '../services/calculationEngineService.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ items: getEngineMetadataList() });
});

router.get('/cad-viewer/document', (_req, res, next) => {
  try {
    res.json({ html: getCadViewerDocument() });
  } catch (err) {
    next(err);
  }
});

router.get('/integrated/bundle', (_req, res, next) => {
  try {
    res.json(getIntegratedBundle());
  } catch (err) {
    next(err);
  }
});

router.get('/integrated/document', (_req, res, next) => {
  try {
    res.json({ html: getIntegratedDocument() });
  } catch (err) {
    next(err);
  }
});

router.get('/:engineId/document', (req, res, next) => {
  try {
    const doc = decodeEngineDocument(req.params.engineId);
    if (!doc) {
      return res.status(404).json({ error: `Engine '${req.params.engineId}' not found` });
    }
    return res.json(doc);
  } catch (err) {
    return next(err);
  }
});

export default router;
