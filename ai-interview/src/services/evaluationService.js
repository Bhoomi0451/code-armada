const config = require('../config');
const InputValidator = require('../validators/inputValidator');
const JsonValidator = require('../validators/jsonValidator');
const buildEvaluationPrompt = require('../prompts/evaluationPrompt');
const { createAIProvider } = require('./ai');

/**
 * Service responsible for Feature D & E: Evaluating answers and generating follow-ups.
 */
class EvaluationService {
  constructor(aiProvider = null) {
    this.aiProvider = aiProvider || createAIProvider();
  }

  /**
   * Evaluates a candidate's answer to a specific interview question.
   * @param {Object} params
   * @param {Object} params.question - The question object (with maxScore, category, etc.)
   * @param {string} params.candidateAnswer - The user's submitted response
   * @param {string} params.sourceCode - Context of user's code
   * @param {Object} params.analysis - Static analysis context
   * @param {number} [params.followUpCount=0] - Number of follow-ups already conducted for this question
   * @returns {Promise<Object>} Evaluated score, status, feedback, and optional follow-up
   */
  async evaluateAnswer({
    question,
    candidateAnswer,
    sourceCode = '',
    analysis = {},
    followUpCount = 0,
  }) {
    if (!question || !question.questionId || question.maxScore === undefined) {
      throw new Error('Valid question object with questionId and maxScore is required.');
    }

    const sanitizedAnswer = InputValidator.validateAnswer(candidateAnswer);
    const maxFollowUps = config.limits.maxFollowUpsPerQuestion;

    const { systemPrompt, userPrompt, schema } = buildEvaluationPrompt({
      question,
      candidateAnswer: sanitizedAnswer,
      sourceCode,
      analysis,
      followUpCount,
      maxFollowUps,
    });

    const completionText = await this.aiProvider.generateCompletion({
      systemPrompt,
      userPrompt,
      responseSchema: schema,
    });

    const parsedData = JsonValidator.parse(completionText);
    JsonValidator.validate(parsedData, schema);

    // Hard boundary enforcement: Clamp score between 0 and question.maxScore
    const rawScore = Number(parsedData.score) || 0;
    const boundedScore = Math.max(0, Math.min(question.maxScore, Math.round(rawScore)));

    // Hard boundary enforcement on follow-ups
    const reachedMaxFollowUps = followUpCount >= maxFollowUps;
    const shouldFollowUp = !reachedMaxFollowUps && Boolean(parsedData.followUpRequired);

    return {
      questionId: question.questionId,
      category: question.category,
      score: boundedScore,
      maxScore: question.maxScore,
      status: parsedData.status,
      feedback: parsedData.feedback,
      strengths: Array.isArray(parsedData.strengths) ? parsedData.strengths : [],
      missingConcepts: Array.isArray(parsedData.missingConcepts) ? parsedData.missingConcepts : [],
      mistakes: Array.isArray(parsedData.mistakes) ? parsedData.mistakes : [],
      improvementSuggestions: Array.isArray(parsedData.improvementSuggestions)
        ? parsedData.improvementSuggestions
        : [],
      followUpRequired: shouldFollowUp,
      followUpQuestion: shouldFollowUp ? (parsedData.followUpQuestion || null) : null,
      evaluatedAt: new Date().toISOString(),
    };
  }
}

module.exports = EvaluationService;
