import { PROBLEMS } from '../data/problems.js';

export const getAllProblems = (req, res) => {
  const list = PROBLEMS.map((p) => ({
    id: p.id,
    title: p.title,
    difficulty: p.difficulty,
    topics: p.topics,
    category: p.category,
    timeLimit: p.timeLimit,
  }));

  res.json({ count: list.length, problems: list });
};

export const getProblemById = (req, res) => {
  const { id } = req.params;
  const problem = PROBLEMS.find((p) => p.id === id || p.slug === id);

  if (!problem) {
    return res.status(404).json({ error: 'Problem not found' });
  }

  const { hiddenTestCases, ...safeProblem } = problem;
  res.json({ problem: safeProblem });
};

export const getFullProblemInternal = (id) => {
  return PROBLEMS.find((p) => p.id === id || p.slug === id) || null;
};
