import {
  CODE_PREFIX,
  CODE_SEQUENCE_TYPE,
  SHIPMENT_CATEGORY,
} from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { getOperationalDate } from '#shared/utils/operational-date';

import { getNextCodeNumber } from './code-sequence.repository.js';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const PIC_LESS_BOX_CATEGORY = {
  [SHIPMENT_CATEGORY.DOCUMENT]: {
    code: 'DOC',
    name: 'Dokumen',
  },
  [SHIPMENT_CATEGORY.GOODS]: {
    code: 'GDS',
    name: 'Barang',
  },
};

export const generateShipmentCode = async (
  originLocation,
  transaction,
  operationalDate = getOperationalDate()
) => {
  const [year, month, day] = operationalDate.split('-');

  const sequenceNumber = await getNextCodeNumber({
    entityType: CODE_SEQUENCE_TYPE.SHIPMENT,
    locationId: originLocation.id,
    operationalDate,
    transaction,
  });

  return (
    `${year.slice(-2)}${month}${day}-${originLocation.code}-` +
    String(sequenceNumber).padStart(3, '0')
  );
};

export const generatePicLessBoxData = async (
  originLocation,
  shipmentCategory,
  transaction,
  operationalDate = getOperationalDate()
) => {
  const category = PIC_LESS_BOX_CATEGORY[shipmentCategory];

  if (!category) {
    throw new AppError('Kategori shipment tidak valid', 400);
  }

  const [year, month, day] = operationalDate.split('-');

  const sequenceNumber = await getNextCodeNumber({
    entityType: CODE_SEQUENCE_TYPE.BOX,
    locationId: originLocation.id,
    operationalDate,
    transaction,
  });

  const number = String(sequenceNumber).padStart(3, '0');
  const monthName = MONTH_NAMES[Number(month) - 1];
  const codePrefix = getPicLessBoxCodePrefix(
    originLocation,
    shipmentCategory,
    operationalDate
  );

  return {
    code: `${codePrefix}${number}`,
    name: `Box ${number} ${day}-${monthName}-${year} - ${category.name}`,
    boxDate: operationalDate,
  };
};

export const generateStandardBoxCode = async (
  originLocation,
  transaction,
  operationalDate = getOperationalDate()
) => {
  const [year, month, day] = operationalDate.split('-');

  const sequenceNumber = await getNextCodeNumber({
    entityType: CODE_SEQUENCE_TYPE.BOX,
    locationId: originLocation.id,
    operationalDate,
    transaction,
  });

  return (
    `${CODE_PREFIX.BOX}-${year.slice(-2)}${month}${day}-` +
    `${originLocation.code}-${String(sequenceNumber).padStart(3, '0')}`
  );
};

export const generateStandardBoxData = async (
  originLocation,
  transaction,
  operationalDate = getOperationalDate()
) => {
  const [year, month, day] = operationalDate.split('-');

  const sequenceNumber = await getNextCodeNumber({
    entityType: CODE_SEQUENCE_TYPE.BOX,
    locationId: originLocation.id,
    operationalDate,
    transaction,
  });

  const number = String(sequenceNumber).padStart(3, '0');
  const monthName = MONTH_NAMES[Number(month) - 1];

  return {
    code:
      `${CODE_PREFIX.BOX}-${year.slice(-2)}${month}${day}-` +
      `${originLocation.code}-${number}`,

    name: `Box ${number} ${day}-${monthName}-${year}`,

    boxDate: operationalDate,
  };
};

export const generateTripCode = async (
  fromLocation,
  toLocation,
  transaction,
  operationalDate = getOperationalDate()
) => {
  if (!toLocation?.code) {
    throw new AppError('Tujuan trip wajib dipilih', 400);
  }

  const [year, month, day] = operationalDate.split('-');

  const sequenceNumber = await getNextCodeNumber({
    entityType: CODE_SEQUENCE_TYPE.TRIP,
    locationId: fromLocation.id,
    operationalDate,
    transaction,
  });

  return (
    `${CODE_PREFIX.TRIP}-${year.slice(-2)}${month}${day}-` +
    `${fromLocation.code}-${toLocation.code}-` +
    String(sequenceNumber).padStart(3, '0')
  );
};

export const getPicLessBoxCodePrefix = (
  originLocation,
  shipmentCategory,
  operationalDate
) => {
  const category = PIC_LESS_BOX_CATEGORY[shipmentCategory];

  if (!category) {
    throw new AppError('Kategori shipment tidak valid', 400);
  }

  const [year, month, day] = operationalDate.split('-');

  return (
    `${CODE_PREFIX.BOX}-${year.slice(-2)}${month}${day}-` +
    `${originLocation.code}-${category.code}-`
  );
};
