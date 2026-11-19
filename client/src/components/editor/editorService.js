const API_BASE_URL = import.meta?.env?.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch supported languages and default boilerplates
 */
export const fetchLanguages = async () => {
  const response = await fetch(`${API_BASE_URL}/execution/languages`);
  if (!response.ok) throw new Error('Failed to fetch languages');
  return response.json();
};

/**
 * Fetch problem details and starter code
 */
export const fetchProblem = async (problemId) => {
  const response = await fetch(`${API_BASE_URL}/problems/${problemId}`);
  if (!response.ok) throw new Error(`Failed to fetch problem '${problemId}'`);
  return response.json();
};

/**
 * Run code against custom stdin or sample test cases
 */
export const runCode = async ({ sourceCode, languageId, stdin, problemId }) => {
  const response = await fetch(`${API_BASE_URL}/execution/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source_code: sourceCode,
      language_id: languageId,
      stdin,
      problem_id: problemId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Run code failed');
  }

  return response.json();
};

/**
 * Submit code for full evaluation against all test cases
 */
export const submitCode = async ({ sourceCode, languageId, problemId, battleId }) => {
  const response = await fetch(`${API_BASE_URL}/execution/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source_code: sourceCode,
      language_id: languageId,
      problem_id: problemId,
      battle_id: battleId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Code submission failed');
  }

  return response.json();
};
