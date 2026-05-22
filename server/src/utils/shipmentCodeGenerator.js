export const generateShipmentCode = () => {
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DEE-SNTL-${randomStr}`;
};
