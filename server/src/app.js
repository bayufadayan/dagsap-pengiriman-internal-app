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
import shipmentRoutes from '#routes/shipment.routes';
import locationRoutes from '#routes/location.routes';
import divisionRoutes from '#routes/division.routes';
import positionRoutes from '#routes/position.routes';
import dashboardRoutes from '#routes/dashboard.routes';
import driverRoutes from '#routes/driver.routes';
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

app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Welcome to Sistem Pengiriman Internal Dagsap Backend',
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
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));
app.use('/api/uploads', uploadRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/divisions', divisionRoutes);
app.use('/api/positions', positionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/drivers', driverRoutes);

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
