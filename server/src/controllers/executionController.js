import { SUPPORTED_LANGUAGES, resolveLanguage } from '../config/judge0.js';
import { runCustomCode, evaluateCodeAgainstTestCases } from '../services/evaluatorService.js';
import { getFullProblemInternal } from './problemController.js';

export const getLanguages = (req, res) => {
  res.json({ languages: SUPPORTED_LANGUAGES });
};

export const runCode = async (req, res) => {
  try {
    const { sourceCode, code, language = 'java', stdin, problemId } = req.body;
    const finalCode = sourceCode || code;

    if (!finalCode) {
      return res.status(400).json({ message: 'Source code is required' });
    }

    const lang = resolveLanguage(language);

    if (problemId) {
      const problem = getFullProblemInternal(problemId);
      if (!problem) {
        return res.status(404).json({ message: 'Problem not found' });
      }

      const result = await evaluateCodeAgainstTestCases({
        sourceCode: finalCode,
        languageId: lang.id,
        testCases: problem.sampleTestCases || [],
        cpuTimeLimit: problem.timeLimit || 2,
        memoryLimit: problem.memoryLimit || 128000,
        problemId: problem.id || problem.slug || problemId,
      });

      return res.json({
        success: true,
        language: lang.slug,
        ...result,
      });
    }

    const output = await runCustomCode({
      sourceCode: finalCode,
      languageId: lang.id,
      stdin: stdin || '',
    });

    return res.json({
      success: output.success,
      language: lang.slug,
      ...output,
    });
  } catch (err) {
    console.error('Run code error:', err);
    return res.status(500).json({ message: err.message || 'Execution error' });
  }
};

export const submitCode = async (req, res) => {
  try {
    const { sourceCode, code, language = 'java', problemId, battleId, userId } = req.body;
    const finalCode = sourceCode || code;

    if (!finalCode || !problemId) {
      return res.status(400).json({ message: 'Source code and problemId are required' });
    }

    const problem = getFullProblemInternal(problemId);
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    const lang = resolveLanguage(language);
    const allTests = [
      ...(problem.sampleTestCases || []),
      ...(problem.hiddenTestCases || []),
    ];

    const result = await evaluateCodeAgainstTestCases({
      sourceCode: finalCode,
      languageId: lang.id,
      testCases: allTests,
      cpuTimeLimit: problem.timeLimit || 2,
      memoryLimit: problem.memoryLimit || 128000,
      problemId: problem.id || problem.slug || problemId,
    });

    return res.json({
      success: true,
      userId: userId || req.user?.id || 'usr_guest',
      battleId: battleId || 'BTL-101',
      problemId,
      sourceCode: finalCode,
      language: lang.slug,
      status: result.status,
      executionResults: result.executionResults,
      passedTestCases: result.passedTestCases,
      totalTestCases: result.totalTestCases,
      executionTime: result.executionTime,
      memoryUsed: result.memoryUsed,
      codingScore: result.codingScore,
      matchId: battleId || 'BTL-101',
      problemStatement: problem.description,
      verdict: result.status,
      runtime: result.runtime,
      memory: result.memory,
      testResults: result.testResults,
      submittedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ message: err.message || 'Submission failed' });
  }
};
