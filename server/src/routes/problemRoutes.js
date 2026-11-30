import express from 'express';
import { getAllProblems, getProblemById } from '../controllers/problemController.js';

const router = express.Router();

// GET /api/problems - List all problems
router.get('/', getAllProblems);

// GET /api/problems/:id - Get specific problem details
router.get('/:id', getProblemById);

export default router;
