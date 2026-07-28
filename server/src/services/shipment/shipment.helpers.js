import { Op } from "sequelize";

import { AppError } from "#errors/app.error";

const SEARCH_FIELDS = [
  "code",
  "sender_name",
  "sender_phone",
  "recipient_name",
  "recipient_phone",
  "notes",
];

const FILTER_FIELDS = [
  "status",
  "created_by_id",
  "sender_id",
  "recipient_id",
  "origin_location_id",
  "destination_location_id",
  "current_location_id",
  "current_box_id",
  "current_driver_trip_id",
];

export const buildShipmentWhere = ({ q, is_round_trip, ...filters } = {}) => {
  const keyword = typeof q === "string" ? q.trim() : "";
  const where = {};

  if (keyword) {
    where[Op.or] = SEARCH_FIELDS.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    }));
  }

  for (const field of FILTER_FIELDS) {
    const value = filters[field];

    if (value !== undefined && value !== null && value !== "") {
      where[field] = value;
    }
  }

  if (typeof is_round_trip === "boolean") {
    where.is_round_trip = is_round_trip;
  }

  return where;
};

export const validateActiveRecord = async (
  model,
  id,
  label,
  { attributes, optional = false, transaction } = {},
) => {
  if (!id && optional) return null;

  const record = await model.findOne({
    where: { id, is_active: true },
    attributes,
    transaction,
  });

  if (!record) {
    throw new AppError(`${label} tidak ditemukan atau tidak aktif`, 404);
  }

  return record;
};
