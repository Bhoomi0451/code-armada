/**
 * JSON Schema definition for Feature D & E: Answer Evaluation & Follow-Up.
 */
const evaluationSchema = {
  type: 'object',
  properties: {
    score: { type: 'number' },
    status: {
      type: 'string',
      enum: ['correct', 'partially_correct', 'incorrect'],
    },
    feedback: { type: 'string' },
    strengths: {
      type: 'array',
      items: { type: 'string' },
    },
    missingConcepts: {
      type: 'array',
      items: { type: 'string' },
    },
    mistakes: {
      type: 'array',
      items: { type: 'string' },
    },
    improvementSuggestions: {
      type: 'array',
      items: { type: 'string' },
    },
    followUpRequired: { type: 'boolean' },
    followUpQuestion: { type: 'string' }, // Can be null or string
  },
  required: [
    'score',
    'status',
    'feedback',
    'strengths',
    'missingConcepts',
    'mistakes',
    'improvementSuggestions',
    'followUpRequired',
  ],
};

module.exports = evaluationSchema;
