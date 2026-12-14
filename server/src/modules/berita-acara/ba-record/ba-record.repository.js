import { Op } from 'sequelize';

import db from '#database/models/index';

export const findBaRecordsByCreator = (userId) =>
  db.BaRecord.findAll({
    where: { creator_id: userId },
    attributes: ['id', 'ba_number', 'status', 'created_at'],
    include: [{ association: 'type', attributes: ['name'] }],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

export const findBaVerificationsByUser = (userId) =>
  db.BaApproval.findAll({
    where: { status: { [Op.in]: ['pending', 'approved', 'rejected'] } },
    attributes: ['id', 'ba_approval_flow_step_id', 'status', 'decided_at'],
    include: [
      {
        association: 'flowStep',
        attributes: ['id', 'label', 'sequence'],
        where: { role: 'verificator' },
        required: true,
      },
      {
        association: 'record',
        required: true,
        attributes: ['id', 'ba_number', 'status', 'created_at'],
        include: [
          { association: 'type', attributes: ['name'] },
          { association: 'creator', attributes: ['id', 'name'] },
          {
            association: 'mapping',
            required: true,
            attributes: ['id'],
            include: [
              {
                association: 'steps',
                required: true,
                attributes: ['ba_approval_flow_step_id'],
                where: { user_id: userId },
              },
            ],
          },
        ],
      },
    ],
    order: [['id', 'DESC']],
  });
