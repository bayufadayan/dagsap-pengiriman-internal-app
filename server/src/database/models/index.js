import sequelize from '#config/db.config';
import { DataTypes } from 'sequelize';

import DivisionModel from './division.js';
import PositionModel from './position.js';
import OfficeLocationModel from './officelocation.js';
import UserModel from './user.js';
import ShipmentModel from './shipment.js';
import RouteModel from './route.js';
import ItemModel from './item.js';
import ItemRouteModel from './itemroute.js';
import AssignmentModel from './assignment.js';
import DeliveryProofModel from './deliveryproof.js';
import RecipientModel from './recipient.js';
import ShipmentLogModel from './shipmentlog.js';
import ScanLogModel from './scanlog.js';

const db = {};

db.Division = DivisionModel(sequelize, DataTypes);
db.Position = PositionModel(sequelize, DataTypes);
db.OfficeLocation = OfficeLocationModel(sequelize, DataTypes);
db.User = UserModel(sequelize, DataTypes);
db.Shipment = ShipmentModel(sequelize, DataTypes);
db.Route = RouteModel(sequelize, DataTypes);
db.Item = ItemModel(sequelize, DataTypes);
db.ItemRoute = ItemRouteModel(sequelize, DataTypes);
db.Assignment = AssignmentModel(sequelize, DataTypes);
db.DeliveryProof = DeliveryProofModel(sequelize, DataTypes);
db.Recipient = RecipientModel(sequelize, DataTypes);
db.ShipmentLog = ShipmentLogModel(sequelize, DataTypes);
db.ScanLog = ScanLogModel(sequelize, DataTypes);

Object.keys(db).forEach((modelName) => {
  if (db[modelName] && typeof db[modelName].associate === 'function') {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

export default db;
