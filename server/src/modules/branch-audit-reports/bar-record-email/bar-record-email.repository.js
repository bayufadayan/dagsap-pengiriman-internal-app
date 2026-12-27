import { Op } from 'sequelize';

import db from '#database/models/index';

export const createEmail = (data) => db.BarRecordEmail.create(data);

export const findUsers = (ids) => db.User.findAll({
  where: { id: { [Op.in]: ids } },
  attributes: ['id', 'name', 'email'],
});

export const findEmails = (recordId) => db.BarRecordEmail.findAll({
  where: { record_id: recordId },
  include: [{ association: 'sender', attributes: ['id', 'name'] }],
  order: [['created_at', 'DESC'], ['id', 'DESC']],
});
