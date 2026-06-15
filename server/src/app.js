import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import path from 'path';
import cookieParser from 'cookie-parser';
import { authLimiter } from '#middlewares/rateLimit.middleware';
import sequelize from '#config/db.config';
import { corsOptions } from '#config/cors.config';
import { errorHandler, notFoundHandler } from '#middlewares/error.middleware';

import authRoutes from '#routes/auth.routes';
import userRoutes from '#routes/user.routes';
import locationRoutes from '#routes/location.routes';
import positionRoutes from '#routes/position.routes';
import uploadRoutes from '#routes/upload.routes';

const app = express();
const PORT = process.env.PORT;
app.use(helmet());
app.use(morgan('dev'));
app.use(cors(corsOptions));
// app.use(cors({
//   origin: 'https://vicontiel-uncomprehensive-zora.ngrok-free.dev',
//   credentials: true
// }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/api', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Welcome to Sistem Pengiriman Internal Dagsap Backend',
    data: null,
  });
});
app.get('/', (req, res) => {
  return res.redirect('/api');
});

app.get('/ping', (req, res) => {
  const date = new Date();
  const localTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const timestamp = localTime.toISOString().replace('Z', '+07:00');

  return res.status(200).json({
    success: true,
    message: 'Server is running',
    data: {
      timestamp,
    },
  });
});
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));
app.use('/api/uploads', uploadRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/positions', positionRoutes);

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
    process.exit(1);
  }
};

startServer();
