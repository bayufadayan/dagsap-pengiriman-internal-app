/* eslint-disable no-unused-vars */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { rateLimit } from "express-rate-limit";

import { AppError } from '#errors/app.error';
import sequelize from '#config/db.config';
import authRoutes from '#routes/auth.routes';

const app = express();
const PORT = process.env.PORT;
app.use(helmet());
app.use(morgan('dev'));
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || [];
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many login attempts, please try again later.',
    data: null,
  },
});

app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Welcome to JNT Internal Dagsap App Backend',
    data: null,
  });
});

app.get('/ping', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Server is running',
    data: {
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.get('/test-error', (req, res) => {
  throw new AppError('Unauthorized access', 401);
});

app.use((req, res, next) => {
  next(new AppError('Route not found', 404));
});

app.use((err, req, res, next) => {
  console.error({
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    data: null,
  });
});

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log('Database connected successfully');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error);
  }
};

startServer();
