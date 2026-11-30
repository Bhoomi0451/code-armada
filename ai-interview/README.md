# 🤖 Code Armada — AI Interview & Evaluation Module

Independent technical interview and code evaluation engine for **Code Armada** (1v1 coding battle arena).

---

## 📌 Architecture Overview

```text
ai-interview/
├── src/
│   ├── config/              # Central configuration and 100-mark rubric definition
│   ├── services/
│   │   ├── ai/              # Swappable AI provider layer (Gemini, Grok, Mock)
│   │   ├── codeAnalysisService.js  # Feature A: Static algorithmic & complexity analysis
│   │   ├── questionService.js      # Feature B: 5 Personalized interview questions
│   │   ├── evaluationService.js    # Feature D & E: Answer evaluation & follow-up generator
│   │   ├── interviewService.js     # Feature C: Multi-participant session isolation & state machine
│   │   └── reportService.js        # Feature F: Scoreboard-ready final report
│   ├── prompts/             # Injection-hardened AI prompt templates
│   ├── schemas/             # JSON schemas validating AI inputs & outputs
│   ├── validators/          # Input sanitization and resilient markdown/JSON parsers
│   ├── controllers/         # Express endpoint handlers
│   ├── routes/              # Express router (/api/ai-interview)
│   ├── app.js               # Express application factory
│   └── index.js             # Standalone module runner
└── tests/
    ├── unit/                # Unit tests for providers, validators, and services
    └── integration/         # HTTP API & dual-user battle integration tests
```

---

## ⚖️ Scoring Rubric (100 Marks Total)

Each participant receives 5 personalized questions matching their submitted code:

| Evaluation Criterion | Marks | Target Focus |
|---|---:|---|
| **Algorithm Understanding** | 25 | Invariants, search space reduction, approach rationale |
| **Time Complexity** | 20 | Best/worst/average case based on loops & recursion |
| **Space Complexity** | 15 | Auxiliary allocations, pointer memory, in-place behavior |
| **Edge Cases** | 20 | Boundary inputs, empty inputs, duplicates, overflows |
| **Optimization & Trade-offs** | 20 | Alternative data structures, optimal paradigms, trade-offs |
| **Total** | **100** | Transparent, consistent grading across all participants |

### Performance Levels:
- **90 – 100**: `Expert`
- **75 – 89**: `Proficient`
- **50 – 74**: `Competent`
- **< 50**: `Needs Improvement`

---

## 🔌 Teammate Integration Guide

### Mounting into the Main Express Backend

The module can be mounted directly into the main Express server by Member 4 / Backend Lead:

```javascript
// In server/src/app.js:
const express = require('express');
const interviewRoutes = require('../../ai-interview/src/routes/interviewRoutes');

const app = express();
app.use(express.json());

// Mount the AI interview module:
app.use('/api/ai-interview', interviewRoutes);
```

---

## 📡 API Endpoints

### 1. Start an Interview
- **Method**: `POST`
- **URL**: `/api/ai-interview/start`
- **Request Body**:
  ```json
  {
    "matchId": "match_99",
    "userId": "user_arya",
    "problemId": "prob_bs_01",
    "problemStatement": "Find the index of target in a sorted integer array in O(log n).",
    "language": "java",
    "sourceCode": "class Solution { public int search(int[] nums, int target) { ... } }",
    "executionResult": "ACCEPTED"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "success": true,
    "data": {
      "sessionId": "match_99_user_arya",
      "status": "in_progress",
      "totalQuestions": 5,
      "currentQuestionIndex": 0,
      "currentQuestion": {
        "questionId": "q1",
        "category": "algorithm_understanding",
        "maxScore": 25,
        "question": "Why did you choose binary search instead of linear search?",
        "difficulty": "easy"
      }
    }
  }
  ```

---

### 2. Get Current Pending Question
- **Method**: `GET`
- **URL**: `/api/ai-interview/:sessionId/question`
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "sessionId": "match_99_user_arya",
      "status": "in_progress",
      "isFollowUp": false,
      "questionIndex": 0,
      "totalQuestions": 5,
      "question": {
        "questionId": "q1",
        "category": "algorithm_understanding",
        "maxScore": 25,
        "question": "Why did you choose binary search instead of linear search?",
        "difficulty": "easy"
      }
    }
  }
  ```

---

### 3. Submit an Answer
- **Method**: `POST`
- **URL**: `/api/ai-interview/:sessionId/answer`
- **Request Body**:
  ```json
  {
    "answer": "Binary search divides the sorted array search space by half in each iteration, giving O(log n) time complexity."
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "sessionId": "match_99_user_arya",
      "evaluation": {
        "questionId": "q1",
        "category": "algorithm_understanding",
        "score": 25,
        "maxScore": 25,
        "status": "correct",
        "feedback": "Clear explanation of logarithmic search space halving.",
        "strengths": ["Identified array halving accurately"],
        "missingConcepts": [],
        "mistakes": [],
        "improvementSuggestions": [],
        "followUpRequired": false,
        "followUpQuestion": null
      },
      "isCompleted": false,
      "nextStep": { ... }
    }
  }
  ```

---

### 4. Get Final Scoreboard Report
- **Method**: `GET`
- **URL**: `/api/ai-interview/:sessionId/result`
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": {
      "matchId": "match_99",
      "userId": "user_arya",
      "problemId": "prob_bs_01",
      "completionStatus": "completed",
      "algorithmIdentified": "Binary Search",
      "overallUnderstanding": "Strong",
      "finalScore": 92,
      "maxScore": 100,
      "performanceLevel": "Expert",
      "categoryScores": {
        "algorithmUnderstanding": { "earned": 25, "max": 25 },
        "timeComplexity": { "earned": 20, "max": 20 },
        "spaceComplexity": { "earned": 15, "max": 15 },
        "edgeCases": { "earned": 16, "max": 20 },
        "optimizationTradeoffs": { "earned": 16, "max": 20 }
      },
      "strengths": ["Clear explanation of divide and conquer", "Accurate loop analysis"],
      "weaknesses": ["Missed integer overflow in mid index calculation"],
      "improvementSuggestions": ["Use l + (r - l) / 2 to avoid 32-bit integer overflow"],
      "interviewHistory": [ ... ]
    }
  }
  ```

---

## 🧪 Running Tests

To run the complete test suite (unit + integration):

```powershell
cd C:\CodeArmada\code-armada\ai-interview
npm test
```

## 🚀 Running Standalone Server

```powershell
cd C:\CodeArmada\code-armada\ai-interview
node src/index.js
```
