import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import sequelize from '#config/db.config';
import { errorHandler, notFoundHandler } from '#middlewares/error.middleware';

import authRoutes from '#routes/auth.routes';
import userRoutes from '#routes/user.routes';
import shipmentRoutes from '#routes/shipment.routes';
import locationRoutes from '#routes/location.routes';
import dashboardRoutes from '#routes/dashboard.routes';
import driverRoutes from '#routes/driver.routes';
import monitoringRoutes from '#routes/monitoring.routes';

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
app.use(cookieParser());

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
app.use('/api/users', userRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/monitoring', monitoringRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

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
