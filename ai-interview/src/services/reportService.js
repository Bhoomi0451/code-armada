const config = require('../config');

/**
 * Service responsible for Feature F: Generating the final structured interview report.
 */
class ReportService {
  /**
   * Derives a performance level string from the total interview score.
   * @param {number} score
   * @returns {string} 'Expert' | 'Proficient' | 'Competent' | 'Needs Improvement'
   */
  static getPerformanceLevel(score) {
    if (score >= 90) return 'Expert';
    if (score >= 75) return 'Proficient';
    if (score >= 50) return 'Competent';
    return 'Needs Improvement';
  }

  /**
   * Compiles the comprehensive scoreboard report from the session state.
   * @param {Object} session
   * @returns {Object} Structured report suitable for the scoreboard
   */
  static generateReport(session) {
    const { matchId, userId, problemId, analysis, history, questions, status } = session;

    let totalScore = 0;
    const categoryScores = {};
    const allStrengths = new Set();
    const allWeaknesses = new Set();
    const allImprovements = new Set();

    // Initialize category tracking
    for (const [cat, marks] of Object.entries(config.rubric)) {
      if (cat !== 'totalMarks') {
        categoryScores[cat] = { earned: 0, max: marks };
      }
    }

    // Process history items
    for (const item of history) {
      if (item.type === 'primary_answer') {
        const cat = item.category;
        const earned = item.evaluation.score || 0;
        const max = item.evaluation.maxScore || (categoryScores[cat]?.max || 20);

        if (!categoryScores[cat]) {
          categoryScores[cat] = { earned: 0, max };
        }
        categoryScores[cat].earned = Math.min(max, (categoryScores[cat].earned || 0) + earned);

        totalScore += earned;

        // Collect feedback aggregates
        (item.evaluation.strengths || []).forEach((s) => allStrengths.add(s));
        (item.evaluation.missingConcepts || []).forEach((m) => allWeaknesses.add(`Missed concept: ${m}`));
        (item.evaluation.mistakes || []).forEach((m) => allWeaknesses.add(m));
        (item.evaluation.improvementSuggestions || []).forEach((i) => allImprovements.add(i));
      } else if (item.type === 'follow_up_answer') {
        // Bonus or adjustment from follow-up if applicable
        if (item.evaluation.status === 'correct' && item.evaluation.score > 0) {
          const cat = item.category;
          if (categoryScores[cat] && categoryScores[cat].earned < categoryScores[cat].max) {
            const recoveryPoints = Math.min(
              categoryScores[cat].max - categoryScores[cat].earned,
              Math.round(item.evaluation.score * 0.3) // partial score recovery for good follow-up
            );
            categoryScores[cat].earned += recoveryPoints;
            totalScore += recoveryPoints;
          }
        }
        (item.evaluation.strengths || []).forEach((s) => allStrengths.add(s));
      }
    }

    // Bound total score within 0 to totalMarks
    totalScore = Math.max(0, Math.min(config.rubric.totalMarks, totalScore));

    return {
      matchId,
      userId,
      problemId,
      completionStatus: status,
      algorithmIdentified: analysis?.algorithm || 'Unknown',
      overallUnderstanding: totalScore >= 75 ? 'Strong' : totalScore >= 50 ? 'Moderate' : 'Weak',
      finalScore: totalScore,
      maxScore: config.rubric.totalMarks,
      performanceLevel: this.getPerformanceLevel(totalScore),
      categoryScores,
      questionCount: questions.length,
      answeredCount: history.filter((h) => h.type === 'primary_answer').length,
      strengths: Array.from(allStrengths),
      weaknesses: Array.from(allWeaknesses),
      improvementSuggestions: Array.from(allImprovements),
      interviewHistory: history.map((h) => ({
        questionId: h.questionId,
        category: h.category,
        type: h.type,
        questionText: h.questionText,
        candidateAnswer: h.candidateAnswer,
        scoreEarned: h.evaluation.score,
        maxScore: h.evaluation.maxScore,
        status: h.evaluation.status,
        feedback: h.evaluation.feedback,
      })),
      generatedAt: new Date().toISOString(),
    };
  }
}

module.exports = ReportService;
