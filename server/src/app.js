import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import path from 'path';
import cookieParser from 'cookie-parser';
// import { authLimiter } from '#middlewares/rateLimit.middleware';
import sequelize from '#config/db.config';
import { corsOptions } from '#config/cors.config';
import { errorHandler, notFoundHandler } from '#middlewares/error.middleware';

import authRoutes from '#routes/auth.routes';
import userRoutes from '#routes/user.routes';
import locationRoutes from '#routes/location.routes';
import uploadRoutes from '#routes/upload.routes';
import boxRoutes from '#routes/box.routes';
import driverTripRoutes from '#routes/driver-trip.routes';
import shipmentRoutes from '#routes/shipment.routes';
import shipmentItemRoutes from '#routes/shipment-item.routes';
import boxShipmentRoutes from '#routes/box-shipment.routes';
import deliveryProofRoutes from '#routes/delivery-proof.routes';
import complaintRoutes from '#routes/complaint.routes';
import notificationLogRoutes from '#routes/notification-log.routes';
import dashboardRoutes from '#routes/dashboard.routes';
import userRoleRoutes from '#routes/user-role.routes';

const app = express();
const PORT = process.env.PORT;
app.use(helmet({crossOriginResourcePolicy: { policy: "cross-origin" }}));
app.use(morgan('dev'));
app.use(cors(corsOptions));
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
app.use('/api/auth', authRoutes);
// app.use('/api/auth', authLimiter, authRoutes);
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
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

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
