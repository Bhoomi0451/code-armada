import { PROBLEMS } from '../data/problems.js';

export const getAllProblems = (req, res) => {
  // return summary of problems for problem list
  const list = PROBLEMS.map((p) => ({
    id: p.id,
    title: p.title,
    difficulty: p.difficulty,
    tags: p.tags,
    timeLimit: p.timeLimit,
  }));

  res.json({ count: list.length, problems: list });
};

export const getProblemById = (req, res) => {
  const { id } = req.params;
  const problem = PROBLEMS.find((p) => p.id === id);

  if (!problem) {
    return res.status(404).json({ error: 'Problem not found' });
  }

  // exclude hidden tests so user cannot inspect them from browser
  const { hiddenTestCases, ...safeProblem } = problem;
  res.json({ problem: safeProblem });
};

// internal helper for submission testing
export const getFullProblemInternal = (id) => {
  return PROBLEMS.find((p) => p.id === id) || null;
};
