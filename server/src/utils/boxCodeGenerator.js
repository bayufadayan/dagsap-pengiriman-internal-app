const BOX_PREFIX = 'BOX';

function sanitizeCodeSegment(value = '') {
  return String(value)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeDateStamp(boxDate) {
  return String(boxDate).replace(/-/g, '');
}

export function generateBoxCode(location, boxDate) {
  const locationCode = sanitizeCodeSegment(location?.code || location?.name || location?.id || 'LOC');
  const dateStamp = normalizeDateStamp(boxDate);
  const randomSuffix = generateRandomSuffix(2);

  return `${BOX_PREFIX}-${locationCode}-${dateStamp}-${randomSuffix}`;
}

function generateRandomSuffix(length) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}
