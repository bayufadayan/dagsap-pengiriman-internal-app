import { Op } from 'sequelize';

const DRIVER_TRIP_PREFIX = 'TRIP';
const DRIVER_TRIP_SEQUENCE_LENGTH = 3;

function padNumber(value, length = DRIVER_TRIP_SEQUENCE_LENGTH) {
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

function getNextDriverTripSequence(latestTripCode) {
  if (!latestTripCode) return 1;

  const parts = latestTripCode.split('-');
  const lastSequence = Number(parts[parts.length - 1]);

  if (!Number.isInteger(lastSequence) || lastSequence < 1) return 1;

  return lastSequence + 1;
}

export async function generateDriverTripCode(DriverTripModel, options = {}) {
  const { transaction } = options;
  const dateStamp = getJakartaDateStamp();
  const codePrefix = `${DRIVER_TRIP_PREFIX}-${dateStamp}-`;

  const latestDriverTrip = await DriverTripModel.findOne({
    where: {
      code: {
        [Op.like]: `${codePrefix}%`,
      },
    },
    order: [['created_at', 'DESC']],
    transaction,
  });

  const nextSequence = getNextDriverTripSequence(latestDriverTrip?.code);

  return `${codePrefix}${padNumber(nextSequence)}`;
}
