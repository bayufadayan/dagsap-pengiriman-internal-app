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

/**
 * Tidak memakai angka 1 dan 0
 * Dan tidak memakai huruf I, O
 * Untuk menghindari kebingungan / Human error
 */
function generateRandomSuffix(length) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

export default function generateCode(prefix, location, date) {
  const locationCode = sanitizeCodeSegment(location?.code || 'LOC');
  const dateStamp = normalizeDateStamp(date);
  const randomSuffix = generateRandomSuffix(2);

  return `${prefix}-${locationCode}-${dateStamp}-${randomSuffix}`;
}
