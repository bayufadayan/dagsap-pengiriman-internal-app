export const generateDefaultBoxName = (sequenceNumber, boxDate) => {
  const sequence = String(sequenceNumber).padStart(3, '0');
  const compactDate = String(boxDate).replaceAll('-', '').slice(2);

  return `BOX ${sequence} ${compactDate}`;
};
