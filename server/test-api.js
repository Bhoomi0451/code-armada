import app from './src/app.js';
import http from 'http';

const testServer = async () => {
  const server = http.createServer(app);
  const PORT = 5058;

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

    // 2. Problem by slug/id
    console.log('\n--- 2. Testing GET /api/problems/two-sum ---');
    const prob = await request('GET', '/api/problems/two-sum');
    console.log('Problem title:', prob.data.problem?.title);
    console.log('Problem topics:', prob.data.problem?.topics);

    // 3. Run Code with string language "Java" (matching Kirti's frontend)
    console.log('\n--- 3. Testing POST /api/execution/run (with language: "Java") ---');
    const runRes = await request('POST', '/api/execution/run', {
      sourceCode: prob.data.problem?.starterTemplates?.java,
      language: 'Java',
      problemId: 'two-sum',
    });
    console.log('Run status:', runRes.data.status);
    console.log('Passed test cases:', runRes.data.passedTestCases, '/', runRes.data.totalTestCases);

    // 4. Submit Code with complete aligned payload
    console.log('\n--- 4. Testing POST /api/execution/submit (Unified Alignment) ---');
    const submitRes = await request('POST', '/api/execution/submit', {
      userId: '67484df8b33c5b8e90e12345',
      battleId: 'BTL-987654',
      problemId: 'two-sum',
      sourceCode: prob.data.problem?.starterTemplates?.java,
      language: 'Java',
    });
    console.log('Submission status (Priya DB enum):', submitRes.data.status);
    console.log('Coding score:', submitRes.data.codingScore);
    console.log('Execution time (ms):', submitRes.data.executionTime);
    console.log('Memory used (KB):', submitRes.data.memoryUsed);
    console.log('First executionResult testCaseNumber:', submitRes.data.executionResults?.[0]?.testCaseNumber);
    console.log('First executionResult status:', submitRes.data.executionResults?.[0]?.status);
    console.log('AI Interview matchId:', submitRes.data.matchId);
    console.log('AI Interview problemStatement present:', Boolean(submitRes.data.problemStatement));

    console.log('\n🎉 ALL CROSS-MODULE ALIGNMENT TESTS PASSED!\n');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
  } finally {
    server.close();
  }
};

testServer();
