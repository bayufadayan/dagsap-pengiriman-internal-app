'use strict';
const { PICKUP_ASSIGNMENT_MODE } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('locations', 'pickup_assignment_mode', {
      type: Sequelize.ENUM(...Object.values(PICKUP_ASSIGNMENT_MODE)),
      allowNull: false,
      defaultValue: PICKUP_ASSIGNMENT_MODE.DRIVER_SELF_SERVICE,
      after: 'location_flow_type',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('locations', 'pickup_assignment_mode');
  },
};
