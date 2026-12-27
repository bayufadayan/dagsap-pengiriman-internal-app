'use strict';

const { BOXES_STATUS } = require('#shared/constants/enum.constants');

const boxStatusesWithoutArrived = Object.values(BOXES_STATUS).filter(
  (status) => status !== BOXES_STATUS.ARRIVED
);

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('boxes', 'status', {
      type: Sequelize.ENUM(...Object.values(BOXES_STATUS)),
      allowNull: false,
      defaultValue: BOXES_STATUS.OPEN,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate(
      'boxes',
      { status: BOXES_STATUS.PICKED_UP },
      { status: BOXES_STATUS.ARRIVED }
    );

    await queryInterface.changeColumn('boxes', 'status', {
      type: Sequelize.ENUM(...boxStatusesWithoutArrived),
      allowNull: false,
      defaultValue: BOXES_STATUS.OPEN,
    });
  },
};
