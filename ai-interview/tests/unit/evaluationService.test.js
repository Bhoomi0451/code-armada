const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const EvaluationService = require('../../src/services/evaluationService');
const { MockProvider } = require('../../src/services/ai');

describe('Feature D & E: Answer Evaluation & Follow-Up Service', () => {
  const sampleQuestion = {
    questionId: 'q1',
    category: 'algorithm_understanding',
    question: 'Why did you choose binary search instead of linear search for this problem?',
    maxScore: 25,
    expectedConcepts: ['search space reduction', 'time efficiency'],
  };

  const sampleContext = {
    sourceCode: 'class Solution { ... }',
    analysis: { algorithm: 'Binary Search' },
  };

  test('should accurately evaluate a solid answer with score and feedback', async () => {
    const service = new EvaluationService(new MockProvider());
    const result = await service.evaluateAnswer({
      question: sampleQuestion,
      candidateAnswer: 'Binary search reduces the search space by half in every step giving O(log n) efficiency.',
      ...sampleContext,
    });

    assert.equal(result.questionId, 'q1');
    assert.equal(result.category, 'algorithm_understanding');
    assert.equal(result.maxScore, 25);
    assert.ok(result.score > 0 && result.score <= 25);
    assert.equal(result.status, 'correct');
    assert.ok(Array.isArray(result.strengths));
    assert.ok(Array.isArray(result.missingConcepts));
    assert.equal(result.followUpRequired, false);
    assert.equal(result.followUpQuestion, null);
  });

  test('should clamp score within [0, maxScore] even if AI returns out-of-range value', async () => {
    const mockProvider = new MockProvider({
      nextResponse: {
        score: 999, // Out of bounds
        status: 'correct',
        feedback: 'Good',
        strengths: [],
        missingConcepts: [],
        mistakes: [],
        improvementSuggestions: [],
        followUpRequired: false,
        followUpQuestion: null,
      },
    });

    const service = new EvaluationService(mockProvider);
    const result = await service.evaluateAnswer({
      question: sampleQuestion, // maxScore is 25
      candidateAnswer: 'Good answer',
      ...sampleContext,
    });

    assert.equal(result.score, 25); // Clamped to maxScore
  });

  test('should trigger follow-up question when answer is incomplete and limit is not reached', async () => {
    const mockProvider = new MockProvider({
      nextResponse: {
        score: 10,
        status: 'partially_correct',
        feedback: 'You mentioned dividing the array, but omitted how the bounds update.',
        strengths: ['Identified halving'],
        missingConcepts: ['Pointers update logic'],
        mistakes: ['Did not specify middle index update'],
        improvementSuggestions: ['Explain left and right pointer movements'],
        followUpRequired: true,
        followUpQuestion: 'Can you explain how the left and right pointers are updated after comparing nums[mid]?',
      },
    });

    const service = new EvaluationService(mockProvider);
    const result = await service.evaluateAnswer({
      question: sampleQuestion,
      candidateAnswer: 'I divide the array into halves until found.',
      followUpCount: 0,
      ...sampleContext,
    });

    assert.equal(result.status, 'partially_correct');
    assert.equal(result.followUpRequired, true);
    assert.ok(result.followUpQuestion.includes('left and right pointers'));
  });

  test('should NOT allow follow-up if max follow-up limit has already been reached', async () => {
    const mockProvider = new MockProvider({
      nextResponse: {
        score: 12,
        status: 'partially_correct',
        feedback: 'Still partially correct',
        strengths: [],
        missingConcepts: ['Mid calculation'],
        mistakes: [],
        improvementSuggestions: [],
        followUpRequired: true, // AI attempts another follow-up
        followUpQuestion: 'What about overflow?',
      },
    });

    const service = new EvaluationService(mockProvider);
    const result = await service.evaluateAnswer({
      question: sampleQuestion,
      candidateAnswer: 'Because mid is in the middle.',
      followUpCount: 1, // Already reached maxFollowUpsPerQuestion (1)
      ...sampleContext,
    });

    // Hard constraint: follow-up must be suppressed to prevent endless interviews
    assert.equal(result.followUpRequired, false);
    assert.equal(result.followUpQuestion, null);
  });

  test('should reject empty or whitespace-only answers', async () => {
    const service = new EvaluationService(new MockProvider());

    await assert.rejects(
      async () => service.evaluateAnswer({
        question: sampleQuestion,
        candidateAnswer: '   ',
        ...sampleContext,
      }),
      /Answer must be a non-empty string/
    );
  });

  test('should reject answers exceeding maximum allowed character length', async () => {
    const service = new EvaluationService(new MockProvider());
    const overlyLongAnswer = 'word '.repeat(1000); // Exceeds 2000 chars

    await assert.rejects(
      async () => service.evaluateAnswer({
        question: sampleQuestion,
        candidateAnswer: overlyLongAnswer,
        ...sampleContext,
      }),
      /exceeds maximum allowed limit/
    );
  });
});
