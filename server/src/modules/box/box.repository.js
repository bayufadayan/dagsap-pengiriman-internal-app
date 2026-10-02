import { Op } from 'sequelize';

import db from '#database/models/index';
import { BOXES_STATUS } from '#shared/constants/enum.constants';

const { Box } = db;

export const findOpenPicLessBox = ({ locationId, boxDate, codePrefix, transaction }) => {
  return Box.findOne({
    where: {
      location_id: locationId,
      box_date: boxDate,
      status: BOXES_STATUS.OPEN,
      code: {
        [Op.like]: `${codePrefix}%`,
      },
    },
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const createPicLessBox = ({ code, name, locationId, boxDate, transaction }) => {
  return Box.create(
    {
      code,
      name,
      location_id: locationId,
      destination_location_id: null,
      box_date: boxDate,
      status: BOXES_STATUS.OPEN,
    },
    { transaction }
  );
};

export const findBoxByIdForUpdate = (id, transaction) => {
  return Box.findByPk(id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const completeBoxById = (id, completedAt, transaction) => {
  return Box.update(
    {
      status: BOXES_STATUS.COMPLETED,
      completed_at: completedAt,
    },
    {
      where: {
        id,
      },
      transaction,
    }
  );
};
