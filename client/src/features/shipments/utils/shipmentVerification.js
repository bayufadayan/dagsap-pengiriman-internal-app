function getPhoneLastFour(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 4) return "";
  return digits.slice(-4);
}

export function getAllowedPhoneLastFour(shipment) {
  return [shipment?.sender_phone, shipment?.recipient_phone]
    .map(getPhoneLastFour)
    .filter(Boolean);
}
