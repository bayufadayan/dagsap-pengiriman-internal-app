import { Op } from 'sequelize';

import db from '#database/models/index';
import { SHIPMENT_STATUS } from '#shared/constants/enum.constants';

const { Shipment } = db;

export const countActiveOutgoingByUserId = (userId) =>
  Shipment.count({
    where: {
      sender_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
  });

export const countUnfinishedIncomingByUserId = (userId) =>
  Shipment.count({
    where: {
      recipient_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
  });

export const countCompletedByUserId = (userId) =>
  Shipment.count({
    where: {
      status: SHIPMENT_STATUS.DELIVERED,
      [Op.or]: [{ sender_id: userId }, { recipient_id: userId }],
    },
  });

export const countCreatedByUserId = (userId) =>
  Shipment.count({
    where: { created_by_id: userId },
  });

export const findUnfinishedIncomingByUserId = (userId) =>
  Shipment.findAll({
    where: {
      recipient_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'notes',
      'status',
      'created_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: 10,
  });

export const findRecentOutgoingByUserId = (userId) =>
  Shipment.findAll({
    where: { sender_id: userId },
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'notes',
      'status',
      'created_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: 5,
  });

export const findActiveOutgoingByUserId = (userId) =>
  Shipment.findAll({
    where: {
      sender_id: userId,
      status: {
        [Op.notIn]: [SHIPMENT_STATUS.DELIVERED, SHIPMENT_STATUS.CANCELLED],
      },
    },
    attributes: [
      'id',
      'code',
      'sender_id',
      'sender_name',
      'recipient_id',
      'recipient_name',
      'shipment_category',
      'notes',
      'status',
      'created_at',
    ],
    include: [
      {
        association: 'originLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'destinationLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'currentLocation',
        attributes: ['id', 'code', 'name'],
      },
      {
        association: 'items',
        attributes: [
          'id',
          'position',
          'item_name',
          'quantity',
          'description',
          'img_item_url',
        ],
      },
    ],
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: 10,
  });
