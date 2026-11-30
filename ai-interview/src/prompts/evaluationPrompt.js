const evaluationSchema = require('../schemas/evaluationSchema');

/**
 * Builds system and user prompts for Feature D & E: Answer Evaluation & Follow-Up.
 */
function buildEvaluationPrompt({ question, candidateAnswer, sourceCode, analysis, followUpCount, maxFollowUps }) {
  const canFollowUp = followUpCount < maxFollowUps;

  const systemPrompt = `You are a rigorous technical interviewer evaluating a candidate's verbal/written answer on Code Armada.

EVALUATION CRITERIA:
1. TECHNICAL ACCURACY: Grade strictly on correctness and understanding. DO NOT award high scores merely because an answer sounds confident or uses buzzwords.
2. EXPECTED CONCEPTS: Check whether the candidate mentions the expected core concepts.
3. SCORING BOUNDS: The score MUST be between 0 and ${question.maxScore}.
   - Full marks: Covers all concepts correctly and clearly.
   - Partial marks: Right direction but misses key boundary, edge case, or detailed mathematical reasoning.
   - 0 or minimal marks: Factually wrong, irrelevant, or pure buzzwords without substance.
4. STATUS: Set status to "correct", "partially_correct", or "incorrect".
5. FOLLOW-UP DECISION:
   - Maximum allowed follow-ups for this question: ${maxFollowUps}. Current follow-ups already conducted: ${followUpCount}.
   - Can another follow-up be asked? ${canFollowUp ? 'YES' : 'NO (Limit reached, must finalize)'}.
   - If YES and the answer is "partially_correct" or "incorrect" or demonstrates weak understanding, set "followUpRequired": true and provide a specific, targeted "followUpQuestion".
   - If NO or if the answer is thoroughly "correct", set "followUpRequired": false and "followUpQuestion": null.
6. STRICT JSON: Return only valid JSON conforming to the schema.`;

  const userPrompt = `Evaluate the candidate's answer to the following technical question.

[QUESTION DETAILS]
- Question ID: ${question.questionId}
- Category: ${question.category}
- Question: ${question.question}
- Max Marks: ${question.maxScore}
- Expected Concepts: ${(question.expectedConcepts || []).join(', ')}

[CANDIDATE CODE CONTEXT]
- Algorithm: ${analysis?.algorithm || 'DSA Solution'}
- Code Snippet:
\`\`\`
${sourceCode}
\`\`\`

[CANDIDATE ANSWER]
"${candidateAnswer}"

REQUIRED JSON STRUCTURE:
{
  "score": <number between 0 and ${question.maxScore}>,
  "status": "correct | partially_correct | incorrect",
  "feedback": "<Clear constructive feedback explaining the evaluation>",
  "strengths": ["<Specific concept the candidate explained well>"],
  "missingConcepts": ["<Concepts the candidate failed to mention or explain>"],
  "mistakes": ["<Concrete errors or misconceptions in the candidate's answer>"],
  "improvementSuggestions": ["<Actionable suggestion to improve their technical explanation>"],
  "followUpRequired": <true if follow-up is needed AND canFollowUp is true, else false>,
  "followUpQuestion": <"<Targeted question probing the missing concept>" or null>
}`;

  return {
    systemPrompt,
    userPrompt,
    schema: evaluationSchema,
  };
}

module.exports = buildEvaluationPrompt;
