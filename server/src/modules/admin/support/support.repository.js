import { Op } from 'sequelize';

import db from '#database/models/index';
import { FILE_SOURCE_TYPE, IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';

const { ImageManagement, DeliveryProof, AdminDeliveryProofReview, CodeSequence, Location, Shipment, ShipmentItem, Box, DriverTrip, BaType, User, BarRecord, BarRecordResponse, BarRecordReview } = db;

export const listImages = async ({ page, limit, q, source_type, uploaded_by_id, is_deleted, from, to, sort_by, sort_order }) => {
  const where = {};
  if (q) where.file_name = { [Op.like]: `%${q}%` };
  if (source_type) where.source_type = source_type;
  if (uploaded_by_id) where.uploaded_by_id = uploaded_by_id;
  if (is_deleted === 'true') where.deleted_at = { [Op.ne]: null };
  if (is_deleted === 'false') where.deleted_at = null;
  if (from || to) where.created_at = { ...(from && { [Op.gte]: `${from} 00:00:00` }), ...(to && { [Op.lte]: `${to} 23:59:59` }) };

  const { rows, count } = await ImageManagement.findAndCountAll({
    where,
    include: [{ association: 'uploadedBy', attributes: ['id', 'name'] }],
    order: [[sort_by, sort_order], ['id', 'DESC']],
    limit, offset: (page - 1) * limit,
  });
  return { rows, pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) } };
};

export const findImage = (id, transaction) => ImageManagement.findByPk(id, {
  include: [{ association: 'uploadedBy', attributes: ['id', 'name'] }],
  transaction, ...(transaction && { lock: transaction.LOCK.UPDATE }),
});

export const getImageSource = async (image) => {
  if (!image.source_row_id) {
    // Older uploads may be used by URL without a source_row_id pointer.
    if (image.source_type === 'delivery_proof') {
      const proof = await DeliveryProof.findOne({ where: { file_url: image.image_url }, attributes: ['id', 'shipment_id'] });
      if (proof) return { kind: 'delivery_proof', id: proof.id, shipment_id: proof.shipment_id };
    }
    if (image.source_type === 'shipment_item') {
      const item = await ShipmentItem.findOne({ where: { img_item_url: image.image_url }, attributes: ['id', 'shipment_id', 'item_name'] });
      if (item) return { kind: 'shipment_item', id: item.id, shipment_id: item.shipment_id, name: item.item_name };
    }
    return null;
  }
  if (image.source_type === 'shipment_item') {
    const item = await ShipmentItem.findByPk(image.source_row_id, { attributes: ['id', 'shipment_id', 'item_name'] });
    return item ? { kind: 'shipment_item', id: item.id, shipment_id: item.shipment_id, name: item.item_name } : null;
  }
  if (image.source_type === 'delivery_proof') {
    const proof = await DeliveryProof.findByPk(image.source_row_id, { attributes: ['id', 'shipment_id'] });
    return proof ? { kind: 'delivery_proof', id: proof.id, shipment_id: proof.shipment_id } : null;
  }
  if (image.source_type === 'executive_pickup_proof') {
    const trip = await DriverTrip.findByPk(image.source_row_id, { attributes: ['id', 'code'] });
    return trip ? { kind: 'driver_trip', id: trip.id, name: trip.code } : null;
  }
  if (image.source_type === FILE_SOURCE_TYPE.BA_TEMPLATE) {
    const type = await BaType.findByPk(image.source_row_id, { attributes: ['id', 'code', 'name'] });
    return type ? { kind: 'ba_type', id: type.id, code: type.code, name: type.name } : null;
  }
  if (image.source_type === IMAGE_SOURCE_TYPE.USER_SIGNATURE) {
    const user = await User.findByPk(image.source_row_id, { attributes: ['id', 'name'] });
    return user ? { kind: 'user', id: user.id, name: user.name } : null;
  }
  return null;
};

export const hasImageReferences = async (image, transaction) => {
  if (image.source_row_id !== null) return true;
  if (image.source_type === IMAGE_SOURCE_TYPE.USER_SIGNATURE &&
    (await BarRecord.count({ where: { auditor_signature_url: image.image_url }, transaction }) ||
      await BarRecordResponse.count({ where: { signature_url: image.image_url }, transaction }) ||
      await BarRecordReview.count({ where: { signature_url: image.image_url }, transaction }))) return true;
  const [items, proofs] = await Promise.all([
    ShipmentItem.count({ where: { img_item_url: image.image_url }, transaction }),
    DeliveryProof.count({ where: { file_url: image.image_url }, transaction }),
  ]);
  return items > 0 || proofs > 0;
};

export const listProofs = async ({ page, limit, q, shipment_id, uploaded_by_id, from, to, sort_by, sort_order }) => {
  const where = {};
  const shipmentWhere = q ? { code: { [Op.like]: `%${q}%` } } : undefined;
  if (shipment_id) where.shipment_id = shipment_id;
  if (uploaded_by_id) where.uploaded_by_id = uploaded_by_id;
  if (from || to) where.created_at = { ...(from && { [Op.gte]: `${from} 00:00:00` }), ...(to && { [Op.lte]: `${to} 23:59:59` }) };

  const { rows, count } = await DeliveryProof.findAndCountAll({
    where,
    include: [
      { association: 'shipment', attributes: ['id', 'code', 'status'], ...(shipmentWhere && { where: shipmentWhere, required: true }) },
      { association: 'uploadedBy', attributes: ['id', 'name'] },
    ],
    distinct: true, order: [[sort_by, sort_order], ['id', 'DESC']],
    limit, offset: (page - 1) * limit,
  });
  const ids = rows.map((row) => row.id);
  const reviews = ids.length ? await AdminDeliveryProofReview.findAll({
    where: { delivery_proof_id: { [Op.in]: ids } },
    order: [['created_at', 'DESC'], ['id', 'DESC']],
  }) : [];
  const latest = new Map();
  for (const review of reviews) {
    if (!latest.has(String(review.delivery_proof_id))) latest.set(String(review.delivery_proof_id), review);
  }
  return {
    rows: rows.map((row) => ({ ...row.toJSON(), latest_review: latest.get(String(row.id)) ?? null })),
    pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) },
  };
};

export const findProof = (id, transaction) => DeliveryProof.findByPk(id, {
  include: [
    { association: 'shipment', attributes: ['id', 'code', 'status'] },
    { association: 'uploadedBy', attributes: ['id', 'name'] },
  ],
  transaction, ...(transaction && { lock: transaction.LOCK.UPDATE }),
});

export const findProofReviews = (proofId, transaction) => AdminDeliveryProofReview.findAll({
  where: { delivery_proof_id: proofId },
  include: [
    { association: 'reviewedBy', attributes: ['id', 'name'] },
    { association: 'replacementProof', attributes: ['id', 'shipment_id', 'created_at'] },
  ],
  order: [['created_at', 'DESC'], ['id', 'DESC']], transaction,
});

export const listSequences = async ({ page, limit, entity_type, location_id, from, to, sort_by, sort_order }) => {
  const where = {};
  if (entity_type) where.entity_type = entity_type;
  if (location_id) where.location_id = location_id;
  if (from || to) where.sequence_date = { ...(from && { [Op.gte]: from }), ...(to && { [Op.lte]: to }) };
  const { rows, count } = await CodeSequence.findAndCountAll({
    where, order: [[sort_by, sort_order], ['id', 'DESC']],
    limit, offset: (page - 1) * limit,
  });
  const locations = await Location.findAll({
    where: { id: { [Op.in]: [...new Set(rows.map((row) => row.location_id))] } },
    attributes: ['id', 'name', 'code'],
  });
  const locationMap = new Map(locations.map((location) => [location.id, location.toJSON()]));
  return {
    rows: rows.map((row) => ({ ...row.toJSON(), location: locationMap.get(row.location_id) ?? null })),
    pagination: { page, limit, totalData: count, totalPage: Math.ceil(count / limit) },
  };
};

export const findSequence = (id, transaction) => CodeSequence.findByPk(id, {
  transaction, ...(transaction && { lock: transaction.LOCK.UPDATE }),
});

export const findLocation = (id, transaction) => Location.findByPk(id, { transaction });

// Generated codes include date, location code and a numeric suffix. Verify the
// highest suffix already issued before an administrative counter change.
export const findHighestIssuedNumber = async (sequence, transaction) => {
  const [year, month, day] = String(sequence.sequence_date).split('-');
  const datePart = `${year.slice(-2)}${month}${day}`;
  let model;
  let codePrefix;
  let where;

  if (sequence.entity_type === 'shipment') {
    model = Shipment;
    codePrefix = `${datePart}-`;
    where = { origin_location_id: sequence.location_id };
  } else if (sequence.entity_type === 'box') {
    model = Box;
    codePrefix = `BOX-${datePart}-`;
    where = { location_id: sequence.location_id, box_date: sequence.sequence_date };
  } else {
    model = DriverTrip;
    codePrefix = `TRIP-${datePart}-`;
    where = { from_location_id: sequence.location_id };
  }

  // Location code may have changed since an older code was issued. Filter by
  // stable location ID as well as the code date prefix to catch those rows.
  const rows = await model.findAll({
    attributes: ['code'],
    where: { ...where, code: { [Op.like]: `${codePrefix}%` } },
    transaction,
  });
  let highest = 0;
  for (const row of rows) {
    if (!row.code.startsWith(codePrefix)) continue;
    const suffix = row.code.split('-').at(-1);
    if (!/^\d+$/.test(suffix)) continue;
    const number = Number(suffix);
    if (Number.isSafeInteger(number) && number > highest) highest = number;
  }
  return highest;
};
