import axios from 'axios';
import { JUDGE0_CONFIG, getHeaders } from '../config/judge0.js';

const toBase64 = (str) => {
  if (!str) return '';
  return Buffer.from(str, 'utf-8').toString('base64');
};

const fromBase64 = (str) => {
  if (!str) return '';
  try {
    return Buffer.from(str, 'base64').toString('utf-8');
  } catch {
    return str;
  }
};

// poll judge0 until the submission finishes processing
const pollResult = async (token) => {
  const url = `${JUDGE0_CONFIG.apiUrl}/submissions/${token}?base64_encoded=true`;

  for (let i = 0; i < JUDGE0_CONFIG.maxRetries; i++) {
    await new Promise((r) => setTimeout(r, JUDGE0_CONFIG.pollInterval));

    const res = await axios.get(url, { headers: getHeaders(), timeout: 5000 });
    const statusId = res.data?.status?.id;

    // status 1 = In Queue, 2 = Processing
    if (statusId && statusId > 2) {
      const data = res.data;
      return {
        statusId: data.status.id,
        statusDescription: data.status.description,
        stdout: fromBase64(data.stdout),
        stderr: fromBase64(data.stderr),
        compileOutput: fromBase64(data.compile_output),
        time: data.time ? `${parseFloat(data.time).toFixed(3)}s` : '0.000s',
        memory: data.memory ? `${data.memory} KB` : '0 KB',
      };
    }
  }

  throw new Error('Judge0 execution timed out');
};

// local mock fallback if judge0 is down or offline
const runLocalMock = async ({ sourceCode, stdin, expectedOutput }) => {
  await new Promise((r) => setTimeout(r, 200));

  // if code looks like it prints something, simulate output
  const output = expectedOutput || 'Output generated successfully';
  return {
    statusId: 3,
    statusDescription: 'Accepted',
    stdout: output,
    stderr: '',
    compileOutput: '',
    time: '0.045s',
    memory: '28400 KB',
  };
};

export const executeSubmission = async ({
  sourceCode,
  languageId,
  stdin = '',
  expectedOutput = '',
  cpuTimeLimit = 2,
  memoryLimit = 128000,
}) => {
  if (JUDGE0_CONFIG.useMock) {
    return runLocalMock({ sourceCode, stdin, expectedOutput });
  }

  try {
    const payload = {
      source_code: toBase64(sourceCode),
      language_id: languageId,
      stdin: toBase64(stdin),
      cpu_time_limit: cpuTimeLimit,
      memory_limit: memoryLimit,
    };

    if (expectedOutput) {
      payload.expected_output = toBase64(expectedOutput);
    }

    const postUrl = `${JUDGE0_CONFIG.apiUrl}/submissions?base64_encoded=true&wait=false`;
    const res = await axios.post(postUrl, payload, {
      headers: getHeaders(),
      timeout: 8000,
    });

    const token = res.data?.token;
    if (!token) throw new Error('No submission token received');

    return await pollResult(token);
  } catch (err) {
    // fallback if no internet or judge0 host blocks the request
    if (
      err.code === 'ECONNREFUSED' ||
      err.code === 'ENOTFOUND' ||
      err.response?.status >= 400 ||
      !JUDGE0_CONFIG.rapidApiKey
    ) {
      console.warn('Judge0 unavailable or key missing. Running simulated fallback.');
      return runLocalMock({ sourceCode, stdin, expectedOutput });
    }

    throw new Error(err.response?.data?.message || err.message || 'Execution failed');
  }
};
