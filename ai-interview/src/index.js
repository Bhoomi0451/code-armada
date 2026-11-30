const createApp = require('./app');
const config = require('./config');

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`===============================================`);
  console.log(`⚔️  Code Armada — AI Interview Module Active   ⚔️`);
  console.log(`===============================================`);
  console.log(`📡 Server running on port: ${config.port}`);
  console.log(`🤖 AI Provider:           ${config.aiProvider}`);
  console.log(`🎯 Health check:           http://localhost:${config.port}/health`);
  console.log(`🚀 API Base:               http://localhost:${config.port}/api/ai-interview`);
  console.log(`===============================================`);
});

module.exports = server;
