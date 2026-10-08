export function getCourierRecipientKey(shipment) {
  if (shipment.recipient?.id) {
    return "recipient:" + shipment.recipient.id;
  }

  return "shipment:" + shipment.id;
}

export function groupCourierShipmentsByRecipient(shipments) {
  const groups = new Map();

  for (const shipment of shipments) {
    const key = getCourierRecipientKey(shipment);
    const current = groups.get(key);

    if (current) {
      current.shipments.push(shipment);
      continue;
    }

    groups.set(key, {
      key,
      recipient: shipment.recipient,
      destinationLocation: shipment.destinationLocation,
      shipments: [shipment],
    });
  }

  return Array.from(groups.values());
}
