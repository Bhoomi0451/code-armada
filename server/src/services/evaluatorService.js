import { executeSubmission } from './judge0Service.js';

// trim trailing whitespace and normalize newlines
const cleanOutput = (text) => {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();
};

// run against custom input or single sample test
export const runCustomCode = async ({ sourceCode, languageId, stdin }) => {
  const res = await executeSubmission({
    sourceCode,
    languageId,
    stdin: stdin || '',
  });

  const ok = res.statusId <= 3;
  return {
    success: ok,
    verdict: res.statusDescription,
    stdout: res.stdout,
    stderr: res.stderr,
    compileOutput: res.compileOutput,
    time: res.time,
    memory: res.memory,
  };
};

// evaluate multiple test cases for submission or sample check
export const evaluateCodeAgainstTestCases = async ({
  sourceCode,
  languageId,
  testCases = [],
  cpuTimeLimit = 2,
  memoryLimit = 128000,
}) => {
  if (!testCases.length) {
    throw new Error('Test case list cannot be empty');
  }

  const results = [];
  let verdict = 'Accepted';
  let totalTime = 0;
  let maxMemory = 0;
  let passed = 0;
  let compileErr = '';

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];

    const exec = await executeSubmission({
      sourceCode,
      languageId,
      stdin: tc.input,
      expectedOutput: tc.expectedOutput,
      cpuTimeLimit,
      memoryLimit,
    });

    // compilation error
    if (exec.statusId === 6 || exec.compileOutput) {
      verdict = 'Compilation Error';
      compileErr = exec.compileOutput;
      results.push({
        testCase: i + 1,
        passed: false,
        verdict: 'Compilation Error',
        compileOutput: exec.compileOutput,
        isHidden: !!tc.isHidden,
      });
      break;
    }

    // TLE
    if (exec.statusId === 5) {
      if (verdict === 'Accepted') verdict = 'Time Limit Exceeded';
      results.push({
        testCase: i + 1,
        passed: false,
        verdict: 'Time Limit Exceeded',
        time: exec.time,
        isHidden: !!tc.isHidden,
      });
      continue;
    }

    // Runtime error
    if (exec.statusId >= 7 && exec.statusId <= 12) {
      if (verdict === 'Accepted') verdict = 'Runtime Error';
      results.push({
        testCase: i + 1,
        passed: false,
        verdict: 'Runtime Error',
        stderr: exec.stderr,
        time: exec.time,
        isHidden: !!tc.isHidden,
      });
      continue;
    }

    // compare actual vs expected
    const actual = cleanOutput(exec.stdout);
    const expected = cleanOutput(tc.expectedOutput);
    const isCorrect = actual === expected;

    if (isCorrect) {
      passed++;
    } else if (verdict === 'Accepted') {
      verdict = 'Wrong Answer';
    }

    const t = parseFloat(exec.time) || 0;
    totalTime += t;
    const mem = parseInt(exec.memory, 10) || 0;
    if (mem > maxMemory) maxMemory = mem;

    results.push({
      testCase: i + 1,
      passed: isCorrect,
      verdict: isCorrect ? 'Accepted' : 'Wrong Answer',
      input: tc.isHidden ? '[Hidden]' : tc.input,
      expected: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
      output: tc.isHidden ? (isCorrect ? '[Hidden]' : actual) : actual,
      time: exec.time,
      memory: exec.memory,
      isHidden: !!tc.isHidden,
    });
  }

  return {
    verdict,
    passed: passed === testCases.length,
    totalTestCases: testCases.length,
    passedTestCases: passed,
    runtime: `${totalTime.toFixed(3)}s`,
    memory: `${maxMemory} KB`,
    compileOutput: compileErr,
    testResults: results,
  };
};
