'use strict';
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { env } = require('./config/env');
const { globalLimiter } = require('./middleware/rateLimitMiddleware');
const { sanitize } = require('./middleware/sanitizeMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const historyRoutes = require('./routes/historyRoutes');

function createApp() {
  const app = express();

  app.set('trust proxy', 1); // Render / Vercel sit in front of the app
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        // Same-origin / server-to-server requests have no Origin header.
        if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    })
  );
  app.use(express.json({ limit: '200kb' }));
  app.use(express.urlencoded({ extended: false, limit: '50kb' }));
  app.use(cookieParser());
  app.use(sanitize);

  app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));

  // Friendly response at the API root so visitors who open the server URL know where to go.
  app.get('/', (req, res) => {
    const website = env.clientOrigins.find((o) => o.startsWith('https://')) || env.clientOrigins[0] || null;
    res.json({
      success: true,
      data: {
        name: 'CareerPilot AI API',
        status: 'running',
        message: website ? `This is the API server. Open the website at ${website}` : 'This is the API server.', 
        website,
        health: '/api/health',
      },
    });
  });

  app.use('/api', globalLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/resume', resumeRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api', historyRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
