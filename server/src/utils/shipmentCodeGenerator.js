import { Op } from 'sequelize';

const SHIPMENT_PREFIX = 'SHP';
const SHIPMENT_SEQUENCE_LENGTH = 3;
const ITEM_TYPE_PREFIX = {
  document: 'DOCU',
  package: 'PACK',
};

function padNumber(value, length = 4) {
  return String(value).padStart(length, '0');
}

function getJakartaDateStamp(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  return `${year}${month}${day}`;
}

function getNextShipmentSequence(latestShipmentCode) {
  if (!latestShipmentCode) return 1;

  const parts = latestShipmentCode.split('-');
  const lastSequence = Number(parts[parts.length - 1]);

  if (!Number.isInteger(lastSequence) || lastSequence < 1) return 1;

  return lastSequence + 1;
}

export async function generateShipmentCode(ShipmentModel, options = {}) {
  const { transaction } = options;
  const dateStamp = getJakartaDateStamp();
  const codePrefix = `${SHIPMENT_PREFIX}-${dateStamp}-`;

  const latestShipment = await ShipmentModel.findOne({
    where: {
      code: {
        [Op.like]: `${codePrefix}%`,
      },
    },
    order: [['created_at', 'DESC']],
    transaction,
  });

  const nextSequence = getNextShipmentSequence(latestShipment?.code);

  return `${codePrefix}${padNumber(nextSequence, SHIPMENT_SEQUENCE_LENGTH)}`;
}

export function generateItemCode({ shipmentCode, itemType, itemIndex }) {
  const parts = shipmentCode.split('-');

  const dateStamp = parts[1];
  const shipmentSequence = parts[2];

  const typePrefix = ITEM_TYPE_PREFIX[itemType?.toLowerCase()] || 'ITEM';
  const itemSequence = padNumber(itemIndex + 1, 2);

  return `${typePrefix}-${dateStamp}-${shipmentSequence}-${itemSequence}`;
}
