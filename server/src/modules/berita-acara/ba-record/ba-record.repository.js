import { Op } from 'sequelize';

import db from '#database/models/index';

export const createBaRecord = (data, transaction) =>
  db.BaRecord.create(data, { transaction });

export const findBaNumbersByYearPrefix = (yearPrefix, transaction) =>
  db.BaRecord.findAll({
    attributes: ['ba_number_sequence'],
    where: { ba_number_sequence: { [Op.like]: `${yearPrefix}%` } },
    transaction,
  });

export const createBaApprovals = (items, transaction) =>
  db.BaApproval.bulkCreate(items, { transaction });

export const findBaRecordById = (id, transaction) =>
  db.BaRecord.findByPk(id, {
    ...(transaction ? { transaction, lock: transaction.LOCK.UPDATE } : {}),
  });

export const findBaRecordDetail = (id) =>
  db.BaRecord.findByPk(id, {
    include: [
      { association: 'type', attributes: ['id', 'code', 'name', 'is_document_template', 'template_path', 'template_url', 'fields'] },
      { association: 'creator', attributes: ['id', 'name'] },
      {
        association: 'approvals',
        include: [
          { association: 'flowStep', attributes: ['id', 'sequence', 'label', 'position', 'role'] },
        ],
      },
      {
        association: 'mapping',
        attributes: ['id'],
        include: [
          {
            association: 'steps',
            attributes: ['ba_approval_flow_step_id', 'user_id'],
            include: [{ association: 'user', attributes: ['id', 'name'] }],
          },
        ],
      },
    ],
  });

export const findBaRecordsByCreator = (userId) =>
  db.BaRecord.findAll({
    where: { creator_id: userId },
    attributes: ['id', 'ba_number', 'status', 'created_at'],
    include: [
      { association: 'type', attributes: ['name'] },
      {
        association: 'approvals',
        attributes: ['ba_approval_flow_step_id', 'status'],
        where: { status: 'pending' },
        required: false,
        include: [
          {
            association: 'flowStep',
            attributes: ['id', 'role'],
            where: { role: 'verificator' },
            required: true,
          },
        ],
      },
      {
        association: 'mapping',
        attributes: ['id'],
        include: [
          {
            association: 'steps',
            attributes: ['ba_approval_flow_step_id'],
            include: [{ association: 'user', attributes: ['name'] }],
          },
        ],
      },
    ],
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
