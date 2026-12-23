'use strict';

const {
  DRIVER_TRIP_TYPE,
  LOCATION_ACCESS_TYPE,
} = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('locations', 'access_type', {
      type: Sequelize.ENUM(...Object.values(LOCATION_ACCESS_TYPE)),
      allowNull: false,
      defaultValue: LOCATION_ACCESS_TYPE.STANDARD,
    });

    await queryInterface.addColumn('driver_trips', 'trip_type', {
      type: Sequelize.ENUM(...Object.values(DRIVER_TRIP_TYPE)),
      allowNull: false,
      defaultValue: DRIVER_TRIP_TYPE.STANDARD,
    });

    await queryInterface.changeColumn('driver_trips', 'box_id', {
      type: Sequelize.STRING(21),
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('driver_trips', { box_id: null });

    await queryInterface.changeColumn('driver_trips', 'box_id', {
      type: Sequelize.STRING(21),
      allowNull: false,
    });

    await queryInterface.removeColumn('driver_trips', 'trip_type');
    await queryInterface.removeColumn('locations', 'access_type');
  },
};
