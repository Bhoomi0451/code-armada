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
 * Supports all parameter formats: language (string/id), sourceCode, problemId
 */
export const runCode = async ({ sourceCode, code, language, languageId, stdin, problemId }) => {
  const response = await fetch(`${API_BASE_URL}/execution/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sourceCode: sourceCode || code,
      language: language || languageId,
      stdin,
      problemId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || errorData.message || 'Run code failed');
  }

  return response.json();
};

/**
 * Submit code for full evaluation against all test cases.
 * Returns unified payload compatible with:
 * - Priya's MongoDB Submission model
 * - Arya's AI Interview question generator
 * - Bhoomi's Socket.IO battle submission
 */
export const submitCode = async ({
  sourceCode,
  code,
  language,
  languageId,
  problemId,
  battleId,
  matchId,
  roomCode,
  userId,
}) => {
  const response = await fetch(`${API_BASE_URL}/execution/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sourceCode: sourceCode || code,
      language: language || languageId,
      problemId,
      battleId: battleId || matchId || roomCode,
      userId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || errorData.message || 'Code submission failed');
  }

  return response.json();
};
