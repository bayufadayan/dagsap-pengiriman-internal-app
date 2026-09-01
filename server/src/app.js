import { corsOptions } from '#config/cors.config';
import sequelize from '#config/db.config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import {
  errorHandler,
  notFoundHandler,
} from '#shared/middlewares/error.middleware';
import authRoutes from '#modules/auth/auth.route';

dotenv.config();
const app = express();
const PORT = process.env.PORT;

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-site' },
  })
);
app.use(morgan('dev'));
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.get('/api', (req, res) => {
  return res.status(200).json({
    success: true,
    message: `Welcome to SPID Backend ${process.env.APP_VERSION}`,
    data: null,
  });
});

app.get('/', (req, res) => {
  return res.redirect('/api');
});

app.get('/ping', (req, res) => {
  const now = new Date();
  const localTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const timestamp = localTime.toISOString().replace('Z', '+07:00');

  return res.status(200).json({
    success: true,
    message: 'Server is running',
    data: {
      timestamp,
    },
  });
});

app.use('/api/auth', authRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log('Database connected sucessfully');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

startServer();
