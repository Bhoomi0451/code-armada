import { SUPPORTED_LANGUAGES } from '../config/judge0.js';
import { runCustomCode, evaluateCodeAgainstTestCases } from '../services/evaluatorService.js';
import { getFullProblemInternal } from './problemController.js';

export const getLanguages = (req, res) => {
  res.json({
    languages: SUPPORTED_LANGUAGES,
  });
};

export const runCode = async (req, res) => {
  try {
    const { source_code, sourceCode, language_id, languageId, stdin, problem_id, problemId } = req.body;
    const code = source_code || sourceCode;
    const langId = parseInt(language_id || languageId, 10);
    const pid = problem_id || problemId;

    if (!code || !langId) {
      return res.status(400).json({ error: 'Code and language are required' });
    }

    // if problem_id is given, test against sample test cases
    if (pid) {
      const problem = getFullProblemInternal(pid);
      if (!problem) {
        return res.status(404).json({ error: 'Problem not found' });
      }

      const evaluation = await evaluateCodeAgainstTestCases({
        sourceCode: code,
        languageId: langId,
        testCases: problem.sampleTestCases,
        cpuTimeLimit: problem.timeLimit,
        memoryLimit: problem.memoryLimit,
      });

      return res.json({ mode: 'sample_cases', ...evaluation });
    }

    // otherwise run with whatever stdin was provided
    const output = await runCustomCode({
      sourceCode: code,
      languageId: langId,
      stdin,
    });

    return res.json({ mode: 'custom_stdin', ...output });
  } catch (err) {
    console.error('Run code error:', err);
    return res.status(500).json({ error: err.message || 'Failed to run code' });
  }
};

export const submitCode = async (req, res) => {
  try {
    const { source_code, sourceCode, language_id, languageId, problem_id, problemId, battle_id } = req.body;
    const code = source_code || sourceCode;
    const langId = parseInt(language_id || languageId, 10);
    const pid = problem_id || problemId;

    if (!code || !langId || !pid) {
      return res.status(400).json({ error: 'Code, languageId, and problemId are required' });
    }

    const problem = getFullProblemInternal(pid);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // combine sample and hidden tests for the full score
    const allTests = [
      ...problem.sampleTestCases.map((t) => ({ ...t, isHidden: false })),
      ...problem.hiddenTestCases.map((t) => ({ ...t, isHidden: true })),
    ];

    const evaluation = await evaluateCodeAgainstTestCases({
      sourceCode: code,
      languageId: langId,
      testCases: allTests,
      cpuTimeLimit: problem.timeLimit,
      memoryLimit: problem.memoryLimit,
    });

    return res.json({
      battleId: battle_id || null,
      problemId: pid,
      verdict: evaluation.verdict,
      passed: evaluation.passed,
      passedTestCases: evaluation.passedTestCases,
      totalTestCases: evaluation.totalTestCases,
      runtime: evaluation.runtime,
      memory: evaluation.memory,
      compileOutput: evaluation.compileOutput,
      testResults: evaluation.testResults,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ error: err.message || 'Submission failed' });
  }
};
