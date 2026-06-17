'use strict';

const OLD_SHIPMENT_STATUS_VALUES = [
  'pending',
  'at_origin',
  'boxed',
  'picked_up',
  'in_transit',
  'at_location',
  'delivered',
  'confirmed',
  'completed',
  'return_requested',
  'returning',
  'cancelled',
];

const NEW_SHIPMENT_STATUS_VALUES = [
  'pending',
  'at_origin',
  'boxed',
  'ready_for_pickup',
  'picked_up',
  'in_transit',
  'at_location',
  'delivered',
  'confirmed',
  'completed',
  'return_requested',
  'returning',
  'cancelled',
];

const OLD_TRACKING_EVENT_VALUES = [
  'created',
  'scanned_by_origin_pic',
  'added_to_box',
  'pickup_scanned_by_driver',
  'driver_destination_set',
  'departed',
  'arrived_at_location',
  'scanned_by_pic_at_location',
  'sorted_at_location',
  'forwarded_to_next_box',
  'arrived_at_destination',
  'handed_to_recipient',
  'confirmed_by_recipient',
  'return_requested',
  'return_shipment_created',
  'complaint_created',
  'status_changed',
  'cancelled',
];

const NEW_TRACKING_EVENT_VALUES = [
  'created',
  'scanned_by_origin_pic',
  'added_to_box',
  're_added_to_box',
  'box_locked',
  'pickup_scanned_by_driver',
  'driver_destination_set',
  'departed',
  'arrived_at_location',
  'scanned_by_pic_at_location',
  'sorted_at_location',
  'forwarded_to_next_box',
  'arrived_at_destination',
  'handed_to_recipient',
  'confirmed_by_recipient',
  'return_requested',
  'return_shipment_created',
  'complaint_created',
  'status_changed',
  'cancelled',
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('shipments', 'status', {
      type: Sequelize.ENUM(...NEW_SHIPMENT_STATUS_VALUES),
      allowNull: false,
      defaultValue: 'pending',
    });

    await queryInterface.changeColumn('shipment_tracking', 'event_type', {
      type: Sequelize.ENUM(...NEW_TRACKING_EVENT_VALUES),
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('shipment_tracking', 'event_type', {
      type: Sequelize.ENUM(...OLD_TRACKING_EVENT_VALUES),
      allowNull: false,
    });

    await queryInterface.changeColumn('shipments', 'status', {
      type: Sequelize.ENUM(...OLD_SHIPMENT_STATUS_VALUES),
      allowNull: false,
      defaultValue: 'pending',
    });
  },
};
