import { Op } from 'sequelize';
import db from '#database/models/index';

const { User, Shipment, ShipmentAssignment } = db;

const ACTIVE_SHIPMENT_STATUSES = ['DRIVER_ASSIGNED', 'IN_TRANSIT', 'PARTIAL_DELIVERED'];

export const getAvailableDriversService = async () => {
  const busyAssignments = await ShipmentAssignment.findAll({
    attributes: ['driver_user_id'],
    where: {
      driver_user_id: {
        [Op.ne]: null,
      },
      status: {
        [Op.notIn]: ['CANCELLED', 'COMPLETED'],
      },
    },
    include: [
      {
        model: Shipment,
        as: 'shipment',
        attributes: ['id', 'status'],
        required: true,
        where: {
          status: {
            [Op.in]: ACTIVE_SHIPMENT_STATUSES,
          },
        },
      },
    ],
    raw: true,
  });

  const busyDriverIds = busyAssignments
    .map((assignment) => assignment.driver_user_id)
    .filter(Boolean);

  const whereCondition = {
    role: 'DRIVER',
  };

  if (busyDriverIds.length > 0) {
    whereCondition.id = {
      [Op.notIn]: busyDriverIds,
    };
  }

  const drivers = await User.findAll({
    where: whereCondition,
    attributes: ['id', 'fullname', 'email', 'phone', 'role'],
    order: [['fullname', 'ASC']],
  });

  return drivers;
};
