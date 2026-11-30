import express from 'express';
import {
  getLanguages,
  runCode,
  submitCode,
} from '../controllers/executionController.js';

const router = express.Router();

// GET /api/execution/languages - List supported languages & starter templates
router.get('/languages', getLanguages);

// POST /api/execution/run - Run code against custom stdin or sample test cases
router.post('/run', runCode);

// POST /api/execution/submit - Final submission tested against all test cases
router.post('/submit', submitCode);

export default router;
