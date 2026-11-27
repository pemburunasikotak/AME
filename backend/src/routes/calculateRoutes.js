import { Router } from 'express';
import {
  calculateSfoc,
  calculateCavitation,
  calculateResistanceBase,
  calculatePropulsionInteraction
} from '../services/calculationEngineService.js';

const router = Router();

router.post('/sfoc', (req, res) => {
  try {
    const result = calculateSfoc(req.body || {});
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/cavitation', (req, res) => {
  try {
    const result = calculateCavitation(req.body || {});
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/resistance-base', (req, res) => {
  try {
    const result = calculateResistanceBase(req.body || {});
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/propulsion', (req, res) => {
  try {
    const result = calculatePropulsionInteraction(req.body || {});
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
