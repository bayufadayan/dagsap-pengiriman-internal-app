import sequelize from '#config/db.config';
import { DataTypes } from 'sequelize';

import Location from './location.js';
import User from './user.js';
import Box from './box.js';
import DriverTrip from './driver-trip.js';
import Shipment from './shipment.js';
import ShipmentItem from './shipment-item.js';
import BoxShipment from './box-shipment.js';
import ShipmentTracking from './shipment-tracking.js';
import DeliveryProof from './delivery-proof.js';
import Complaint from './complaint.js';
import NotificationLog from './notification-log.js';
import UserRole from './user-role.js';
import CodeSequence from './code-sequence.js';
import PickupCancellationRequest from './pickup-cancellation-request.js';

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
