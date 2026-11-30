const CodeAnalysisService = require('./codeAnalysisService');
const QuestionService = require('./questionService');
const EvaluationService = require('./evaluationService');
const ReportService = require('./reportService');

/**
 * Service responsible for Feature C: Managing individual interview sessions.
 */
class InterviewService {
  constructor(aiProvider = null) {
    this.codeAnalysisService = new CodeAnalysisService(aiProvider);
    this.questionService = new QuestionService(aiProvider);
    this.evaluationService = new EvaluationService(aiProvider);
    // In-memory session store (can easily be replaced with Redis / MongoDB)
    this.sessions = new Map();
  }

  /**
   * Generates a deterministic, isolated session ID for each match and participant.
   */
  createSessionId(matchId, userId) {
    return `${matchId}_${userId}`;
  }

  /**
   * Starts an individual interview for a participant.
   * @param {Object} submission
   * @returns {Promise<Object>} Initialized session details and the first question
   */
  async startInterview(submission) {
    const { matchId, userId } = submission;
    const sessionId = this.createSessionId(matchId, userId);

    // 1. Analyze the participant's submitted code
    const analysisResult = await this.codeAnalysisService.analyzeCode(submission);

    // 2. Generate 5 personalized questions
    const questions = await this.questionService.generateQuestions({
      problemStatement: submission.problemStatement,
      language: submission.language,
      sourceCode: submission.sourceCode,
      analysis: analysisResult.analysis,
    });

    // 3. Initialize isolated session state
    const session = {
      sessionId,
      matchId,
      userId,
      problemId: submission.problemId,
      language: submission.language,
      sourceCode: submission.sourceCode,
      analysis: analysisResult.analysis,
      questions,
      currentQuestionIndex: 0,
      currentFollowUp: null,
      followUpCountForCurrentQuestion: 0,
      history: [],
      status: 'in_progress',
      finalReport: null,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.sessions.set(sessionId, session);

    return {
      sessionId,
      status: session.status,
      totalQuestions: questions.length,
      currentQuestionIndex: 0,
      currentQuestion: this.sanitizeQuestionForClient(questions[0]),
    };
  }

  /**
   * Fetches the current pending question for a participant.
   * @param {string} sessionId
   */
  getCurrentQuestion(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Interview session "${sessionId}" not found.`);
    }

    if (session.status === 'completed') {
      return {
        sessionId,
        status: 'completed',
        isCompleted: true,
        message: 'Interview already completed.',
      };
    }

    if (session.currentFollowUp) {
      return {
        sessionId,
        status: session.status,
        isFollowUp: true,
        parentQuestionId: session.currentFollowUp.parentQuestionId,
        question: session.currentFollowUp.question,
      };
    }

    const currentQ = session.questions[session.currentQuestionIndex];
    return {
      sessionId,
      status: session.status,
      isFollowUp: false,
      questionIndex: session.currentQuestionIndex,
      totalQuestions: session.questions.length,
      question: this.sanitizeQuestionForClient(currentQ),
    };
  }

  /**
   * Submits an answer to the current question, evaluates it, and moves the session forward.
   * @param {string} sessionId
   * @param {string} answer
   */
  async submitAnswer(sessionId, answer) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Interview session "${sessionId}" not found.`);
    }

    if (session.status === 'completed') {
      throw new Error('Interview is already completed. No more answers can be accepted.');
    }

    let evaluation;
    let answeredQuestionText = '';

    // Case 1: Answering a follow-up question
    if (session.currentFollowUp) {
      const parentQ = session.questions.find(
        (q) => q.questionId === session.currentFollowUp.parentQuestionId
      ) || session.questions[session.currentQuestionIndex];

      answeredQuestionText = session.currentFollowUp.question;

      evaluation = await this.evaluationService.evaluateAnswer({
        question: {
          ...parentQ,
          question: session.currentFollowUp.question,
          maxScore: Math.round(parentQ.maxScore * 0.5), // follow-up scored proportionally
        },
        candidateAnswer: answer,
        sourceCode: session.sourceCode,
        analysis: session.analysis,
        followUpCount: session.followUpCountForCurrentQuestion,
      });

      session.history.push({
        questionId: parentQ.questionId,
        category: parentQ.category,
        type: 'follow_up_answer',
        questionText: answeredQuestionText,
        candidateAnswer: answer,
        evaluation,
        timestamp: new Date().toISOString(),
      });

      // Clear follow-up and advance to next main question
      session.currentFollowUp = null;
      session.followUpCountForCurrentQuestion = 0;
      session.currentQuestionIndex += 1;
    }
    // Case 2: Answering a primary question
    else {
      const currentQ = session.questions[session.currentQuestionIndex];
      answeredQuestionText = currentQ.question;

      evaluation = await this.evaluationService.evaluateAnswer({
        question: currentQ,
        candidateAnswer: answer,
        sourceCode: session.sourceCode,
        analysis: session.analysis,
        followUpCount: session.followUpCountForCurrentQuestion,
      });

      session.history.push({
        questionId: currentQ.questionId,
        category: currentQ.category,
        type: 'primary_answer',
        questionText: answeredQuestionText,
        candidateAnswer: answer,
        evaluation,
        timestamp: new Date().toISOString(),
      });

      // Check if follow-up question should be triggered
      if (evaluation.followUpRequired && evaluation.followUpQuestion) {
        session.currentFollowUp = {
          parentQuestionId: currentQ.questionId,
          question: evaluation.followUpQuestion,
        };
        session.followUpCountForCurrentQuestion += 1;
      } else {
        // Advance to next question
        session.currentQuestionIndex += 1;
        session.followUpCountForCurrentQuestion = 0;
      }
    }

    session.updatedAt = new Date().toISOString();

    // Check if interview is finished
    const isCompleted = session.currentQuestionIndex >= session.questions.length && !session.currentFollowUp;
    if (isCompleted) {
      session.status = 'completed';
      session.finalReport = ReportService.generateReport(session);
    }

    return {
      sessionId,
      evaluation,
      isCompleted,
      nextStep: isCompleted
        ? { message: 'Interview completed. Fetch final report.' }
        : this.getCurrentQuestion(sessionId),
      finalReport: isCompleted ? session.finalReport : null,
    };
  }

  /**
   * Retrieves the final interview report.
   * @param {string} sessionId
   */
  getFinalReport(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Interview session "${sessionId}" not found.`);
    }

    if (session.status !== 'completed' && !session.finalReport) {
      // Generate current progress report if requested mid-interview
      return ReportService.generateReport(session);
    }

    return session.finalReport;
  }

  /**
   * Helper to strip internal scoring expectations before sending question to client.
   */
  sanitizeQuestionForClient(question) {
    if (!question) return null;
    return {
      questionId: question.questionId,
      category: question.category,
      maxScore: question.maxScore,
      question: question.question,
      difficulty: question.difficulty,
    };
  }
}

module.exports = InterviewService;
