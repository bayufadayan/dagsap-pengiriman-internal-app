'use strict';
const {
  LOCATION_TYPE,
  OPERATION_MODE,
  PICKUP_METHOD,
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
      operation_mode: {
        type: Sequelize.ENUM(...Object.values(OPERATION_MODE)),
        allowNull: false,
        defaultValue: OPERATION_MODE.STANDARD,
      },
      pickup_method: {
        type: Sequelize.ENUM(...Object.values(PICKUP_METHOD)),
        allowNull: false,
        defaultValue: PICKUP_METHOD.DRIVER_SELF_SERVICE,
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
