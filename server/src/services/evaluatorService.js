import { executeSubmission } from './judge0Service.js';

const clean = (str) => {
  if (!str) return '';
  return str.trim().replace(/\r\n/g, '\n');
};

const wrapSolutionCode = (code, languageId, problemId) => {
  if (!code) return '';

  if (languageId === 62) {
    if (!code.includes('class Main') && !code.includes('public static void main')) {
      if (problemId === 'two-sum') {
        return `${code}

class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        Solution sol = new Solution();
        int[] ans = sol.twoSum(nums, target);
        if (ans != null && ans.length >= 2) {
            System.out.println(ans[0] + " " + ans[1]);
        }
    }
}`;
      } else if (problemId === 'valid-parentheses') {
        return `${code}

class Main {
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        if (!sc.hasNext()) return;
        String s = sc.next();
        Solution sol = new Solution();
        System.out.println(sol.isValid(s));
    }
}`;
      }
    }
  }

  if (languageId === 71) {
    if (!code.includes('__main__') && !code.includes('sys.stdin')) {
      if (problemId === 'two-sum') {
        return `${code}

import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    if data:
        n = int(data[0])
        nums = [int(x) for x in data[1:n+1]]
        target = int(data[n+1])
        sol = Solution()
        ans = sol.twoSum(nums, target)
        if ans and len(ans) >= 2:
            print(f"{ans[0]} {ans[1]}")
`;
      }
    }
  }

  return code;
};

export const runCustomCode = async ({ sourceCode, languageId, stdin }) => {
  const res = await executeSubmission({ sourceCode, languageId, stdin });
  const isOk = res.statusId <= 3;

  return {
    success: isOk,
    status: isOk ? 'Accepted' : res.statusDescription,
    stdout: res.stdout,
    stderr: res.stderr,
    compileOutput: res.compileOutput,
    time: res.time,
    memory: res.memory,
  };
};

export const evaluateCodeAgainstTestCases = async ({
  sourceCode,
  languageId,
  testCases = [],
  cpuTimeLimit = 2,
  memoryLimit = 128000,
  problemId = 'two-sum',
}) => {
  const finalSourceCode = wrapSolutionCode(sourceCode, languageId, problemId);
  const executionResults = [];
  let overallStatus = 'Accepted';
  let totalTimeMs = 0;
  let maxMemoryKb = 0;
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const isSample = Boolean(tc.isSample ?? !tc.isHidden);

    const res = await executeSubmission({
      sourceCode: finalSourceCode,
      languageId,
      stdin: tc.input,
      expectedOutput: tc.expectedOutput,
      cpuTimeLimit,
      memoryLimit,
    });

    const timeMs = Math.round((parseFloat(res.time) || 0) * 1000);
    const memKb = parseInt(res.memory, 10) || 0;
    totalTimeMs += timeMs;
    if (memKb > maxMemoryKb) maxMemoryKb = memKb;

    if (res.statusId === 6 || res.compileOutput) {
      overallStatus = 'Compilation Error';
      executionResults.push({
        testCaseNumber: i + 1,
        isSample,
        status: 'Compilation Error',
        actualOutput: res.compileOutput,
        expectedOutput: isSample ? tc.expectedOutput : '',
        executionTime: timeMs,
        errorMessage: res.compileOutput,
      });
      break;
    }

    if (res.statusId === 5) {
      if (overallStatus === 'Accepted') overallStatus = 'Time Limit Exceeded';
      executionResults.push({
        testCaseNumber: i + 1,
        isSample,
        status: 'Time Limit Exceeded',
        actualOutput: 'Time Limit Exceeded',
        expectedOutput: isSample ? tc.expectedOutput : '',
        executionTime: timeMs,
        errorMessage: 'Time Limit Exceeded',
      });
      continue;
    }

    if (res.statusId >= 7 && res.statusId <= 12) {
      if (overallStatus === 'Accepted') overallStatus = 'Runtime Error';
      executionResults.push({
        testCaseNumber: i + 1,
        isSample,
        status: 'Runtime Error',
        actualOutput: res.stderr || 'Runtime Error',
        expectedOutput: isSample ? tc.expectedOutput : '',
        executionTime: timeMs,
        errorMessage: res.stderr,
      });
      continue;
    }

    const actual = clean(res.stdout);
    const expected = clean(tc.expectedOutput);
    const passed = actual === expected;

    if (passed) {
      passedCount++;
    } else if (overallStatus === 'Accepted') {
      overallStatus = 'Wrong Answer';
    }

    executionResults.push({
      testCaseNumber: i + 1,
      isSample,
      status: passed ? 'Passed' : 'Failed',
      actualOutput: isSample ? actual : (passed ? '[Hidden Passed]' : actual),
      expectedOutput: isSample ? expected : '',
      executionTime: timeMs,
      errorMessage: passed ? null : 'Wrong Answer',
    });
  }

  const codingScore = testCases.length ? Math.round((passedCount / testCases.length) * 100) : 0;

  return {
    status: overallStatus,
    passedTestCases: passedCount,
    totalTestCases: testCases.length,
    executionTime: totalTimeMs,
    memoryUsed: maxMemoryKb,
    codingScore,
    executionResults,
    runtime: `${(totalTimeMs / 1000).toFixed(3)}s`,
    memory: `${maxMemoryKb} KB`,
    testResults: executionResults.map((r, idx) => ({
      testCase: r.testCaseNumber,
      passed: r.status === 'Passed',
      input: r.isSample ? testCases[idx]?.input : '[Hidden]',
      expected: r.expectedOutput || '[Hidden]',
      output: r.actualOutput,
      time: `${(r.executionTime / 1000).toFixed(3)}s`,
      isHidden: !r.isSample,
    })),
  };
};
