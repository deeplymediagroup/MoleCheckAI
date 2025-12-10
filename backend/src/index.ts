// MoleCheck AI - Backend Server
// Main entry point

import express, { Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import { config } from './config';

// Routes
import authRoutes from './routes/auth.routes';
import profilesRoutes from './routes/profiles.routes';
import lesionsRoutes from './routes/lesions.routes';
import remindersRoutes from './routes/reminders.routes';
import reportsRoutes from './routes/reports.routes';
import subscriptionRoutes from './routes/subscription.routes';

const app = express();

// Middleware
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging (development)
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Serve uploaded files (development only - use CDN in production)
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'MoleCheck AI API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/profiles', profilesRoutes);
app.use('/lesions', lesionsRoutes);
app.use('/reminders', remindersRoutes);
app.use('/reports', reportsRoutes);
app.use('/subscription', subscriptionRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Global error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Error:', err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  }

  res.status(500).json({
    success: false,
    error: config.nodeEnv === 'development' ? err.message : 'Internal server error',
  });
});

// Start server
app.listen(config.port, () => {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   MoleCheck AI - Backend API Server       ║');
  console.log('╚════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on port ${config.port}`);
  console.log(`📍 Environment: ${config.nodeEnv}`);
  console.log(`🔗 API URL: http://localhost:${config.port}`);
  console.log('');
  console.log('Available endpoints:');
  console.log('  GET  /health');
  console.log('  POST /auth/register');
  console.log('  POST /auth/login');
  console.log('  GET  /auth/me');
  console.log('  GET  /profiles');
  console.log('  GET  /lesions');
  console.log('  POST /lesions/:id/photos');
  console.log('  GET  /reminders');
  console.log('  POST /reports/:profileId');
  console.log('  POST /subscription/upgrade');
  console.log('');
  console.log('⚠️  Remember to run: npm run prisma:push (to sync database)');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

export default app;
