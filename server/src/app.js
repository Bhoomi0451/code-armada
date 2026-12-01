import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import problemRoutes from './routes/problemRoutes.js';
import executionRoutes from './routes/executionRoutes.js';
import { JUDGE0_CONFIG } from './config/judge0.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    judge0Mode: JUDGE0_CONFIG.useMock ? 'mock' : 'remote',
    apiUrl: JUDGE0_CONFIG.apiUrl,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/execution', executionRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || 'Something went wrong on the server',
  });
});

export default app;
