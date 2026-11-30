const express = require('express');
const { createInterviewRouter } = require('./routes/interviewRoutes');

function createApp(interviewService = null) {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'ai-interview' });
  });

  // Mount AI Interview routes
  const router = createInterviewRouter(interviewService);
  app.use('/api/ai-interview', router);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Endpoint not found.' });
  });

  // Global error handler
  app.use((err, req, res, next) => {
    console.error('[AI Interview Error]:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  });

  return app;
}

module.exports = createApp;
