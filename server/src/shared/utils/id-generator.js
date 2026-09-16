import crypto from 'crypto';

const getYearMonth = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: '2-digit',
    month: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === 'year').value;
  const month = parts.find((part) => part.type === 'month').value;

  return `${year}${month}`;
};

export const generateCompactId = () => {
  const yearMonth = getYearMonth();
  const random = crypto.randomBytes(8).toString('hex');

  return `${yearMonth}-${random}`;
};
