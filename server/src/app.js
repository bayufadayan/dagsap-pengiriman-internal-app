import cookieParser from 'cookie-parser';
import cors from 'cors';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { corsOptions } from '#config/cors.config';
import sequelize from '#config/db.config';
import logger from '#config/logger.config';
import adminRoutes from '#modules/admin/admin.route';
import authRoutes from '#modules/auth/auth.route';
import beritaAcaraRoutes from '#modules/berita-acara/berita-acara.route';
import boxRoutes from '#modules/box/box.route';
import branchAuditReportsRoutes from '#modules/branch-audit-reports/branch-audit-reports.route';
import courierRoutes from '#modules/courier/courier.route';
import dashboardRoutes from '#modules/dashboard/dashboard.route';
import driverRoutes from '#modules/driver/driver.route';
import driverTripRoutes from '#modules/driver-trip/driver-trip.route';
import locationRoutes from '#modules/location/location.route';
import shipmentRoutes from '#modules/shipment/shipment.route';
import updateRoutes from '#modules/update/update.route';
import uploadRoutes from '#modules/upload/upload.route';
import userRoutes from '#modules/user/user.route';
import { errorHandler, notFoundHandler } from '#shared/middlewares/error.middleware';

dotenv.config();
const app = express();
const PORT = process.env.PORT;

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-site' },
  })
);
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
app.use('/api/berita-acara', beritaAcaraRoutes);
app.use('/api/bar', branchAuditReportsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/updates', updateRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/boxes', boxRoutes);
app.use('/api/driver-trips', driverTripRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/courier', courierRoutes);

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
