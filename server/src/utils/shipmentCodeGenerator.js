export const generateShipmentCode = () => {
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DEE-SNTL-${randomStr}`;
};

export const generateItemCode = () => {
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ITM-DAG-${randomStr}`;
};

export const generateBarcode = () => {
  const randomNum = Math.floor(Math.random() * 10000000000)
    .toString()
    .padStart(10, '0');
  return randomNum;
};
