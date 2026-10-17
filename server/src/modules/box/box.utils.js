import { SHIPMENT_STATUS } from '#shared/constants/enum.constants';

export const getStatusAfterRemovedFromBox = (shipment) => {
  if (shipment.current_location_id === shipment.destination_location_id) {
    return SHIPMENT_STATUS.AT_DESTINATION;
  }

  if (shipment.current_location_id === shipment.origin_location_id) {
    return SHIPMENT_STATUS.PENDING;
  }

  return SHIPMENT_STATUS.AT_TRANSIT;
};
