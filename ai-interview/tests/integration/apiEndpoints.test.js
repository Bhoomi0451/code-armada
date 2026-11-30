const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const InterviewController = require('../../src/controllers/interviewController');
const InterviewService = require('../../src/services/interviewService');
const { MockProvider } = require('../../src/services/ai');

// Helper to create mock Express req/res
function createMockReqRes({ params = {}, body = {}, query = {} } = {}) {
  const req = { params, body, query };
  let statusCode = 200;
  let responseData = null;

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    json(data) {
      responseData = data;
      return res;
    },
    getStatusCode: () => statusCode,
    getResponseData: () => responseData,
  };

  return { req, res };
}

describe('Step 6: Express Controller & API Endpoints', () => {
  const mockService = new InterviewService(new MockProvider());
  const controller = new InterviewController(mockService);

  const samplePayload = {
    matchId: 'match_http_10',
    userId: 'user_arya',
    problemId: 'binary_search_easy',
    problemStatement: 'Search a target value in a sorted array.',
    language: 'java',
    sourceCode: 'class Solution { public int search(int[] n, int t) { return 0; } }',
    executionResult: 'ACCEPTED',
  };

  let activeSessionId;

  test('POST /api/ai-interview/start should start session and return 201 with question 1', async () => {
    const { req, res } = createMockReqRes({ body: samplePayload });
    await controller.startInterview(req, res);

    assert.equal(res.getStatusCode(), 201);
    const body = res.getResponseData();
    assert.equal(body.success, true);
    assert.ok(body.data.sessionId);
    assert.equal(body.data.status, 'in_progress');
    assert.equal(body.data.totalQuestions, 5);
    assert.ok(body.data.currentQuestion);

    activeSessionId = body.data.sessionId;
  });

  test('GET /api/ai-interview/:sessionId/question should return 200 with current question', async () => {
    const { req, res } = createMockReqRes({ params: { sessionId: activeSessionId } });
    controller.getQuestion(req, res);

    assert.equal(res.getStatusCode(), 200);
    const body = res.getResponseData();
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'in_progress');
    assert.ok(body.data.question.questionId);
    assert.ok(body.data.question.question);
  });

  test('POST /api/ai-interview/:sessionId/answer should evaluate answer and return 200', async () => {
    const { req, res } = createMockReqRes({
      params: { sessionId: activeSessionId },
      body: {
        answer: 'I used binary search because the array is sorted, dividing search space in O(log n).',
      },
    });

    await controller.submitAnswer(req, res);

    assert.equal(res.getStatusCode(), 200);
    const body = res.getResponseData();
    assert.equal(body.success, true);
    assert.ok(body.data.evaluation);
    assert.ok(body.data.evaluation.score > 0);
    assert.ok(body.data.nextStep);
  });

  test('GET /api/ai-interview/:sessionId/result should return 200 with report summary', async () => {
    const { req, res } = createMockReqRes({ params: { sessionId: activeSessionId } });
    controller.getResult(req, res);

    assert.equal(res.getStatusCode(), 200);
    const body = res.getResponseData();
    assert.equal(body.success, true);
    assert.equal(body.data.matchId, 'match_http_10');
    assert.equal(body.data.userId, 'user_arya');
    assert.ok(body.data.categoryScores);
    assert.ok(typeof body.data.finalScore === 'number');
  });

  test('POST /api/ai-interview/start should return 400 when missing sourceCode', async () => {
    const invalidPayload = { ...samplePayload };
    delete invalidPayload.sourceCode;

    const { req, res } = createMockReqRes({ body: invalidPayload });
    await controller.startInterview(req, res);

    assert.equal(res.getStatusCode(), 400);
    const body = res.getResponseData();
    assert.equal(body.success, false);
    assert.ok(body.error.includes('sourceCode'));
  });

  test('GET /api/ai-interview/:sessionId/question should return 404 for unknown session', async () => {
    const { req, res } = createMockReqRes({ params: { sessionId: 'unknown_session_id' } });
    controller.getQuestion(req, res);

    assert.equal(res.getStatusCode(), 404);
    const body = res.getResponseData();
    assert.equal(body.success, false);
    assert.ok(body.error.includes('not found'));
  });
});
