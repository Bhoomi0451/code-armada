const InterviewService = require('../services/interviewService');

/**
 * Controller handling HTTP requests for the AI Interview module.
 */
class InterviewController {
  constructor(interviewService = null) {
    this.interviewService = interviewService || new InterviewService();
  }

  /**
   * POST /api/ai-interview/start
   */
  startInterview = async (req, res) => {
    try {
      const payload = req.body;
      const result = await this.interviewService.startInterview(payload);
      return res.status(201).json({
        success: true,
        data: result,
      });
    } catch (err) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }
  };

  /**
   * GET /api/ai-interview/:sessionId/question
   */
  getQuestion = (req, res) => {
    try {
      const { sessionId } = req.params;
      const result = this.interviewService.getCurrentQuestion(sessionId);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      return res.status(err.message.includes('not found') ? 404 : 400).json({
        success: false,
        error: err.message,
      });
    }
  };

  /**
   * POST /api/ai-interview/:sessionId/answer
   */
  submitAnswer = async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { answer } = req.body || {};

      if (!answer) {
        return res.status(400).json({
          success: false,
          error: 'Field "answer" is required in request body.',
        });
      }

      const result = await this.interviewService.submitAnswer(sessionId, answer);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      const statusCode = err.message.includes('not found')
        ? 404
        : err.message.includes('already completed')
        ? 409
        : 400;

      return res.status(statusCode).json({
        success: false,
        error: err.message,
      });
    }
  };

  /**
   * GET /api/ai-interview/:sessionId/result
   */
  getResult = (req, res) => {
    try {
      const { sessionId } = req.params;
      const report = this.interviewService.getFinalReport(sessionId);
      return res.status(200).json({
        success: true,
        data: report,
      });
    } catch (err) {
      return res.status(err.message.includes('not found') ? 404 : 400).json({
        success: false,
        error: err.message,
      });
    }
  };
}

module.exports = InterviewController;
