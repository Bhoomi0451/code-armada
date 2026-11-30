const express = require('express');
const InterviewController = require('../controllers/interviewController');

function createInterviewRouter(interviewService = null) {
  const router = express.Router();
  const controller = new InterviewController(interviewService);

  // POST /api/ai-interview/start
  router.post('/start', controller.startInterview);

  // GET /api/ai-interview/:sessionId/question
  router.get('/:sessionId/question', controller.getQuestion);

  // POST /api/ai-interview/:sessionId/answer
  router.post('/:sessionId/answer', controller.submitAnswer);

  // GET /api/ai-interview/:sessionId/result
  router.get('/:sessionId/result', controller.getResult);

  return router;
}

// Default router instance for simple mounting
const defaultRouter = createInterviewRouter();

module.exports = defaultRouter;
module.exports.createInterviewRouter = createInterviewRouter;
