'use strict';
const {
  LOCATION_TYPE,
  LOCATION_FLOW_TYPE,
  PICKUP_ASSIGNMENT_MODE,
} = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('locations', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      type: {
        type: Sequelize.ENUM(...Object.values(LOCATION_TYPE)),
        allowNull: false,
        defaultValue: LOCATION_TYPE.OFFICE,
      },
      location_flow_type: {
        type: Sequelize.ENUM(...Object.values(LOCATION_FLOW_TYPE)),
        allowNull: false,
        defaultValue: LOCATION_FLOW_TYPE.STANDARD,
      },
      pickup_assignment_mode: {
        type: Sequelize.ENUM(...Object.values(PICKUP_ASSIGNMENT_MODE)),
        allowNull: false,
        defaultValue: PICKUP_ASSIGNMENT_MODE.DRIVER_SELF_SERVICE,
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      phone: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addIndex('locations', ['type']);
    await queryInterface.addIndex('locations', ['is_active']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('locations');
  },
};
