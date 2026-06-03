import sequelize from '#config/db.config';
import { DataTypes } from 'sequelize';

import DivisionModel from './division.js';
import PositionModel from './position.js';
import UserModel from './user.js';
import ShipmentModel from './shipment.js';
import ShipmentRouteModel from './shipmentroute.js';
import ShipmentAssignmentModel from './shipmentassignment.js';
import ShipmentItemModel from './shipmentitem.js';
import ShipmentLogModel from './shipmentlog.js';
import ItemConditionLogModel from './itemconditionlog.js';
import ScanLogModel from './scanlog.js';
import OfficeLocationModel from './officelocation.js';

const db = {};

db.Division = DivisionModel(sequelize, DataTypes);
db.Position = PositionModel(sequelize, DataTypes);
db.User = UserModel(sequelize, DataTypes);
db.Shipment = ShipmentModel(sequelize, DataTypes);
db.ShipmentRoute = ShipmentRouteModel(sequelize, DataTypes);
db.ShipmentAssignment = ShipmentAssignmentModel(sequelize, DataTypes);
db.ShipmentItem = ShipmentItemModel(sequelize, DataTypes);
db.ShipmentLog = ShipmentLogModel(sequelize, DataTypes);
db.ItemConditionLog = ItemConditionLogModel(sequelize, DataTypes);
db.ScanLog = ScanLogModel(sequelize, DataTypes);
db.OfficeLocation = OfficeLocationModel(sequelize, DataTypes);

Object.keys(db).forEach((modelName) => {
  if (db[modelName] && typeof db[modelName].associate === 'function') {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

export default db;
