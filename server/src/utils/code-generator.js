import { CODE_PREFIX } from '#constants/enums.constants';

function sanitizeCodeSegment(value = '') {
  return String(value)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeDateStamp(date) {
  return String(date).replace(/-/g, '').slice(2);
}

export default function generateCode(prefix, location, date, sequenceNumber) {
  if (!Number.isInteger(sequenceNumber) || sequenceNumber <= 0) {
    throw new TypeError('Sequence number harus berupa bilangan bulat positif');
  }

  const locationCode = sanitizeCodeSegment(location?.code || 'LOC');
  const dateStamp = normalizeDateStamp(date);
  const sequenceSuffix = String(sequenceNumber).padStart(3, '0');

  if (prefix === CODE_PREFIX.SHIPMENT) {
    return `${dateStamp}-${locationCode}-${sequenceSuffix}`;
  }

  return `${prefix}-${dateStamp}-${locationCode}-${sequenceSuffix}`;
}
