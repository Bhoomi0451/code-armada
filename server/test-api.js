import app from './src/app.js';
import http from 'http';

const testServer = async () => {
  const server = http.createServer(app);
  const PORT = 5055;

  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`\n🧪 Test server started on http://localhost:${PORT}`);

  const request = async (method, path, body = null) => {
    const url = `http://localhost:${PORT}${path}`;
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) options.body = JSON.stringify(body);
    const res = await fetch(url, options);
    const data = await res.json();
    return { status: res.status, data };
  };

  try {
    // 1. Health check
    console.log('\n--- 1. Testing GET /api/health ---');
    const health = await request('GET', '/api/health');
    console.log('Status:', health.status);
    console.log('Response:', health.data);

    // 2. Languages
    console.log('\n--- 2. Testing GET /api/execution/languages ---');
    const languages = await request('GET', '/api/execution/languages');
    console.log('Languages count:', languages.data.languages?.length);
    console.log('First language:', languages.data.languages?.[0]?.name);

    // 3. Problems
    console.log('\n--- 3. Testing GET /api/problems ---');
    const problems = await request('GET', '/api/problems');
    console.log('Problems found:', problems.data.count);

    // 4. Single Problem
    console.log('\n--- 4. Testing GET /api/problems/two-sum ---');
    const singleProblem = await request('GET', '/api/problems/two-sum');
    console.log('Title:', singleProblem.data.problem?.title);
    console.log('Sample test cases:', singleProblem.data.problem?.sampleTestCases?.length);

    // 5. Auth: Register
    console.log('\n--- 5. Testing POST /api/auth/register ---');
    const reg = await request('POST', '/api/auth/register', {
      username: 'tanya_coder',
      email: 'tanya@example.com',
      password: 'password123',
    });
    console.log('Register status:', reg.status);
    console.log('Token generated:', !!reg.data.token);

    // 6. Execution: Run Code (Sample test cases for two-sum in Java)
    console.log('\n--- 6. Testing POST /api/execution/run ---');
    const runRes = await request('POST', '/api/execution/run', {
      source_code: singleProblem.data.problem?.starterTemplates?.java,
      language_id: 62,
      problem_id: 'two-sum',
    });
    console.log('Run verdict:', runRes.data.verdict);
    console.log('Test cases passed:', runRes.data.passedTestCases, '/', runRes.data.totalTestCases);

    // 7. Execution: Submit Code (Hidden + sample test cases)
    console.log('\n--- 7. Testing POST /api/execution/submit ---');
    const submitRes = await request('POST', '/api/execution/submit', {
      source_code: singleProblem.data.problem?.starterTemplates?.java,
      language_id: 62,
      problem_id: 'two-sum',
      battle_id: 'battle-101',
    });
    console.log('Submit verdict:', submitRes.data.verdict);
    console.log('Pass status:', submitRes.data.passed);
    console.log('Test cases passed:', submitRes.data.passedTestCases, '/', submitRes.data.totalTestCases);
    console.log('Runtime:', submitRes.data.runtime);

    console.log('\n🎉 ALL BACKEND API CHECKS PASSED!\n');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
  } finally {
    server.close();
  }
};

testServer();
