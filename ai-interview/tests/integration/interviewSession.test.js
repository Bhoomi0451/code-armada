const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const InterviewService = require('../../src/services/interviewService');
const { MockProvider } = require('../../src/services/ai');

describe('Features C & F: Multi-User Interview Session & Final Report Integration', () => {
  const matchId = 'battle_match_99';

  const userAryaSubmission = {
    matchId,
    userId: 'user_arya',
    problemId: 'search_sorted_array',
    problemStatement: 'Find target element index in a sorted array in O(log n).',
    language: 'java',
    sourceCode: `
      class Solution {
        public int search(int[] nums, int target) {
          int l = 0, r = nums.length - 1;
          while (l <= r) {
            int m = l + (r - l) / 2;
            if (nums[m] == target) return m;
            if (nums[m] < target) l = m + 1;
            else r = m - 1;
          }
          return -1;
        }
      }
    `,
    executionResult: 'ACCEPTED',
  };

  const userBhoomiSubmission = {
    matchId,
    userId: 'user_bhoomi',
    problemId: 'search_sorted_array',
    problemStatement: 'Find target element index in a sorted array in O(log n).',
    language: 'python',
    sourceCode: `
      def search(nums, target):
          for i in range(len(nums)):
              if nums[i] == target:
                  return i
          return -1
    `,
    executionResult: 'ACCEPTED',
  };

  test('should conduct two completely independent interview sessions in the same match without cross-talk', async () => {
    const interviewService = new InterviewService(new MockProvider());

    // 1. Start Interview for User Arya
    const aryaInit = await interviewService.startInterview(userAryaSubmission);
    assert.equal(aryaInit.sessionId, `${matchId}_user_arya`);
    assert.equal(aryaInit.status, 'in_progress');
    assert.equal(aryaInit.totalQuestions, 5);
    assert.ok(aryaInit.currentQuestion);

    // 2. Start Interview for User Bhoomi
    const bhoomiInit = await interviewService.startInterview(userBhoomiSubmission);
    assert.equal(bhoomiInit.sessionId, `${matchId}_user_bhoomi`);
    assert.equal(bhoomiInit.status, 'in_progress');
    assert.notEqual(aryaInit.sessionId, bhoomiInit.sessionId);

    // 3. User Arya answers all 5 questions sequentially
    for (let i = 0; i < 5; i++) {
      const currentQ = interviewService.getCurrentQuestion(aryaInit.sessionId);
      assert.equal(currentQ.status, 'in_progress');

      const submitResult = await interviewService.submitAnswer(
        aryaInit.sessionId,
        `Arya answer to question ${i + 1} explaining time/space complexities thoroughly.`
      );

      assert.ok(submitResult.evaluation);
      if (i === 4) {
        assert.equal(submitResult.isCompleted, true);
        assert.ok(submitResult.finalReport);
      }
    }

    // 4. Verify User Bhoomi's session was unaffected by Arya's completion
    const bhoomiStatusAfterArya = interviewService.getCurrentQuestion(bhoomiInit.sessionId);
    assert.equal(bhoomiStatusAfterArya.status, 'in_progress');
    assert.equal(bhoomiStatusAfterArya.questionIndex, 0);

    // 5. Complete User Bhoomi's interview
    for (let i = 0; i < 5; i++) {
      await interviewService.submitAnswer(
        bhoomiInit.sessionId,
        `Bhoomi answer to question ${i + 1}.`
      );
    }

    // 6. Fetch final reports for both participants
    const aryaReport = interviewService.getFinalReport(aryaInit.sessionId);
    const bhoomiReport = interviewService.getFinalReport(bhoomiInit.sessionId);

    assert.equal(aryaReport.completionStatus, 'completed');
    assert.equal(bhoomiReport.completionStatus, 'completed');
    assert.equal(aryaReport.userId, 'user_arya');
    assert.equal(bhoomiReport.userId, 'user_bhoomi');

    // Scoreboard metrics
    assert.ok(typeof aryaReport.finalScore === 'number');
    assert.ok(aryaReport.finalScore <= 100 && aryaReport.finalScore >= 0);
    assert.ok(aryaReport.performanceLevel);
    assert.equal(aryaReport.questionCount, 5);
    assert.equal(aryaReport.answeredCount, 5);
    assert.ok(Array.isArray(aryaReport.strengths));
    assert.ok(Array.isArray(aryaReport.improvementSuggestions));
    assert.ok(aryaReport.categoryScores.algorithm_understanding);
    assert.ok(aryaReport.categoryScores.time_complexity);
  });
});
