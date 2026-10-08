import { TRIP_STATUS } from '#shared/constants/enum.constants';

export const mapLocation = (location) => {
  if (!location) {
    return null;
  }

  return {
    id: location.id,
    code: location.code,
    name: location.name,
  };
};

export const getTripState = (trip) => {
  if (trip.status === TRIP_STATUS.ASSIGNED) {
    return 'assigned';
  }

  if (trip.status === TRIP_STATUS.DEPARTED && trip.arrived_at) {
    return 'arrived';
  }

  return 'on_the_way';
};
