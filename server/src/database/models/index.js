import { DataTypes } from 'sequelize';

import sequelize from '#config/db.config';

import AdminActionLog from './admin-action-log.js';
import AdminDeliveryProofReview from './admin-delivery-proof-review.js';
import BaApproval from './ba-approval.js';
import BaApprovalFlow from './ba-approval-flow.js';
import BaApprovalFlowStep from './ba-approval-flow-step.js';
import BaPicMapping from './ba-pic-mapping.js';
import BaPicMappingStep from './ba-pic-mapping-step.js';
import BaRecord from './ba-record.js';
import BaType from './ba-type.js';
import BaUserRole from './ba-user-role.js';
import BarFinalReview from './bar-final-review.js';
import BarRecord from './bar-record.js';
import BarRecordResponse from './bar-record-response.js';
import BarRecordSection from './bar-record-section.js';
import BarRecordStage from './bar-record-stage.js';
import BarResponseSection from './bar-response-section.js';
import BarRole from './bar-role.js';
import BarSection from './bar-section.js';
import BarStage from './bar-stage.js';
import BarType from './bar-type.js';
import BarTypeSection from './bar-type-section.js';
import BarUserRole from './bar-user-role.js';
import Box from './box.js';
import BoxShipment from './box-shipment.js';
import CodeSequence from './code-sequence.js';
import CourierBag from './courier-bag.js';
import DeliveryProof from './delivery-proof.js';
import DevelopmentSuggestion from './development-suggestion.js';
import DriverAccess from './driver-access.js';
import DriverTrip from './driver-trip.js';
import ImageManagement from './image-management.js';
import Location from './location.js';
import PickupCancellationRequest from './pickup-cancellation-request.js';
import Shipment from './shipment.js';
import ShipmentItem from './shipment-item.js';
import ShipmentTracking from './shipment-tracking.js';
import Update from './update.js';
import User from './user.js';
import UserRole from './user-role.js';

const db = {};

db.AdminActionLog = AdminActionLog(sequelize, DataTypes);
db.AdminDeliveryProofReview = AdminDeliveryProofReview(sequelize, DataTypes);
db.BaApproval = BaApproval(sequelize, DataTypes);
db.BaApprovalFlow = BaApprovalFlow(sequelize, DataTypes);
db.BaApprovalFlowStep = BaApprovalFlowStep(sequelize, DataTypes);
db.BaPicMapping = BaPicMapping(sequelize, DataTypes);
db.BaPicMappingStep = BaPicMappingStep(sequelize, DataTypes);
db.BaRecord = BaRecord(sequelize, DataTypes);
db.BaType = BaType(sequelize, DataTypes);
db.BaUserRole = BaUserRole(sequelize, DataTypes);
db.BarRole = BarRole(sequelize, DataTypes);
db.BarUserRole = BarUserRole(sequelize, DataTypes);
db.BarSection = BarSection(sequelize, DataTypes);
db.BarType = BarType(sequelize, DataTypes);
db.BarTypeSection = BarTypeSection(sequelize, DataTypes);
db.BarStage = BarStage(sequelize, DataTypes);
db.BarRecord = BarRecord(sequelize, DataTypes);
db.BarRecordSection = BarRecordSection(sequelize, DataTypes);
db.BarRecordResponse = BarRecordResponse(sequelize, DataTypes);
db.BarResponseSection = BarResponseSection(sequelize, DataTypes);
db.BarFinalReview = BarFinalReview(sequelize, DataTypes);
db.BarRecordStage = BarRecordStage(sequelize, DataTypes);
db.Location = Location(sequelize, DataTypes);
db.User = User(sequelize, DataTypes);
db.Box = Box(sequelize, DataTypes);
db.DriverTrip = DriverTrip(sequelize, DataTypes);
db.ImageManagement = ImageManagement(sequelize, DataTypes);
db.Shipment = Shipment(sequelize, DataTypes);
db.ShipmentItem = ShipmentItem(sequelize, DataTypes);
db.BoxShipment = BoxShipment(sequelize, DataTypes);
db.ShipmentTracking = ShipmentTracking(sequelize, DataTypes);
db.DeliveryProof = DeliveryProof(sequelize, DataTypes);
db.UserRole = UserRole(sequelize, DataTypes);
db.CodeSequence = CodeSequence(sequelize, DataTypes);
db.PickupCancellationRequest = PickupCancellationRequest(sequelize, DataTypes);
db.CourierBag = CourierBag(sequelize, DataTypes);
db.DriverAccess = DriverAccess(sequelize, DataTypes);
db.Update = Update(sequelize, DataTypes);
db.DevelopmentSuggestion = DevelopmentSuggestion(sequelize, DataTypes);

Object.keys(db).forEach((modelName) => {
  if (db[modelName] && typeof db[modelName].associate === 'function') {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

export default db;
