import { DataTypes } from 'sequelize';

import sequelize from '#config/db.config';

import Box from './box.js';
import BoxShipment from './box-shipment.js';
import CodeSequence from './code-sequence.js';
import Complaint from './complaint.js';
import DeliveryProof from './delivery-proof.js';
import DriverTrip from './driver-trip.js';
import Location from './location.js';
import NotificationLog from './notification-log.js';
import PickupCancellationRequest from './pickup-cancellation-request.js';
import Shipment from './shipment.js';
import ShipmentItem from './shipment-item.js';
import ShipmentTracking from './shipment-tracking.js';
import User from './user.js';
import UserRole from './user-role.js';

const db = {};

db.Location = Location(sequelize, DataTypes);
db.User = User(sequelize, DataTypes);
db.Box = Box(sequelize, DataTypes);
db.DriverTrip = DriverTrip(sequelize, DataTypes);
db.Shipment = Shipment(sequelize, DataTypes);
db.ShipmentItem = ShipmentItem(sequelize, DataTypes);
db.BoxShipment = BoxShipment(sequelize, DataTypes);
db.ShipmentTracking = ShipmentTracking(sequelize, DataTypes);
db.DeliveryProof = DeliveryProof(sequelize, DataTypes);
db.Complaint = Complaint(sequelize, DataTypes);
db.NotificationLog = NotificationLog(sequelize, DataTypes);
db.UserRole = UserRole(sequelize, DataTypes);
db.CodeSequence = CodeSequence(sequelize, DataTypes);
db.PickupCancellationRequest = PickupCancellationRequest(sequelize, DataTypes);

Object.keys(db).forEach((modelName) => {
  if (db[modelName] && typeof db[modelName].associate === 'function') {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

export default db;
