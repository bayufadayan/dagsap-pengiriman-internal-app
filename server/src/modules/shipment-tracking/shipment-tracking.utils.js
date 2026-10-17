import {
  SHIPMENT_STATUS,
  SHIPMENT_TRACKING_EVENT,
} from '#shared/constants/enum.constants';

export const getNextStep = (shipment, latestEvent) => {
  if (
    shipment.status === SHIPMENT_STATUS.DELIVERED ||
    shipment.status === SHIPMENT_STATUS.CANCELLED
  ) {
    return null;
  }

  const eventType = latestEvent?.event_type;

  if (eventType === SHIPMENT_TRACKING_EVENT.HANDED_TO_RECIPIENT) {
    return {
      type: 'action_required',
      actor: 'recipient',
      title: 'Konfirmasi penerimaan',
      description: 'Periksa kiriman Anda, lalu konfirmasi penerimaannya.',
    };
  }

  if (eventType === SHIPMENT_TRACKING_EVENT.INTERNAL_COURIER_ASSIGNED) {
    return {
      type: 'waiting',
      actor: 'internal_courier',
      title: 'Menunggu pengantaran',
      description: 'OB/Security akan mengantar kiriman kepada penerima.',
    };
  }

  if (eventType === SHIPMENT_TRACKING_EVENT.DELIVERY_FAILED) {
    return {
      type: 'attention',
      actor: null,
      title: 'Pengantaran terkendala',
      description: 'Kiriman menunggu tindak lanjut atas kendala pengantaran.',
    };
  }

  if (
    eventType === SHIPMENT_TRACKING_EVENT.CREATED ||
    (!eventType && shipment.status === SHIPMENT_STATUS.PENDING)
  ) {
    return {
      type: 'waiting',
      actor: null,
      title: 'Menunggu kiriman disiapkan',
      description: 'Kiriman akan dimasukkan ke box untuk pengiriman.',
    };
  }

  if (
    eventType === SHIPMENT_TRACKING_EVENT.BOXED ||
    eventType === SHIPMENT_TRACKING_EVENT.READY_FOR_PICKUP
  ) {
    return {
      type: 'waiting',
      actor: 'driver',
      title: 'Menunggu penjemputan',
      description: 'Driver akan pickup dan membawa kiriman ke lokasi berikutnya.',
    };
  }

  if (eventType === SHIPMENT_TRACKING_EVENT.ON_THE_WAY) {
    return {
      type: 'waiting',
      actor: 'driver',
      title: 'Menunggu driver tiba',
      description: 'Kiriman sedang dalam perjalanan ke lokasi berikutnya.',
    };
  }

  if (
    eventType === SHIPMENT_TRACKING_EVENT.AT_TRANSIT ||
    eventType === SHIPMENT_TRACKING_EVENT.AT_DESTINATION
  ) {
    return {
      type: 'waiting',
      actor: 'pic',
      title: 'Menunggu kiriman dikeluarkan',
      description: 'PIC akan mengeluarkan kiriman dari box.',
    };
  }

  if (eventType === SHIPMENT_TRACKING_EVENT.REMOVED_FROM_BOX) {
    const currentLocationId =
      shipment.current_location_id ?? shipment.currentLocation?.id;
    const destinationLocationId =
      shipment.destination_location_id ?? shipment.destinationLocation?.id;

    if (currentLocationId && destinationLocationId) {
      if (currentLocationId !== destinationLocationId) {
        return {
          type: 'waiting',
          actor: 'pic',
          title: 'Menunggu diteruskan',
          description: 'PIC akan memasukkan kiriman ke box berikutnya.',
        };
      }

      return {
        type: 'waiting',
        actor: null,
        title: 'Menunggu penyerahan',
        description: 'Kiriman menunggu proses penyerahan kepada penerima.',
      };
    }
  }

  return null;
};
