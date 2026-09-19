import 'dotenv/config';

import cookieParser from 'cookie-parser';
import cors from 'cors';
import crypto from 'crypto';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import pinoHttp from 'pino-http';

import { corsOptions } from '#config/cors.config';
// import { authLimiter } from '#middlewares/rateLimit.middleware';
import sequelize from '#config/db.config';
import logger from '#config/logger.config';
import { errorHandler, notFoundHandler } from '#middlewares/error.middleware';
import { publicTrackingLimiter } from '#middlewares/rate-limit.middleware';
import authRoutes from '#routes/auth.routes';
import boxRoutes from '#routes/box.routes';
import boxShipmentRoutes from '#routes/box-shipment.routes';
import complaintRoutes from '#routes/complaint.routes';
import dashboardRoutes from '#routes/dashboard.routes';
import deliveryProofRoutes from '#routes/delivery-proof.routes';
import driverTripRoutes from '#routes/driver-trip.routes';
import locationRoutes from '#routes/location.routes';
import notificationLogRoutes from '#routes/notification-log.routes';
import publicTrackingRoutes from '#routes/public-tracking.routes';
import shipmentRoutes from '#routes/shipment.routes';
import shipmentItemRoutes from '#routes/shipment-item.routes';
import uploadRoutes from '#routes/upload.routes';
import userRoutes from '#routes/user.routes';
import userRoleRoutes from '#routes/user-role.routes';

const app = express();
const PORT = process.env.PORT;
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  pinoHttp({
    logger,
    quietReqLogger: true,
    genReqId: () => crypto.randomBytes(8).toString('hex'),
    customLogLevel: (req, res, err) => {
      if (res.statusCode >= 500 || err) {
        return 'error';
      }

      if (res.statusCode >= 400) {
        return 'warn';
      }

      return 'info';
    },
  })
);
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// =========== ENDPOINTS ===========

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
app.use('/api/auth', authRoutes);
// app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/public', publicTrackingLimiter, publicTrackingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/user-roles', userRoleRoutes);
app.use('/api/boxes', boxRoutes);
app.use('/api/driver-trips', driverTripRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/shipment-items', shipmentItemRoutes);
app.use('/api/box-shipments', boxShipmentRoutes);
app.use('/api/delivery-proofs', deliveryProofRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/notification-logs', notificationLogRoutes);
app.use('/api/uploads', uploadRoutes);
app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'public', 'uploads'))
);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await sequelize.authenticate();

    logger.info('Database connected successfully');

    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}.`);
    });
  } catch (error) {
    logger.error({ err: error }, 'Database connection failed');
    process.exit(1);
  }
};

startServer();
