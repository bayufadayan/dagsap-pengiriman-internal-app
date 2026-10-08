'use strict';

const { COURIER_BAG_STATUS } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('courier_bag', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      courier_id: {
        type: Sequelize.STRING(21),
        allowNull: false,

        references: {
          model: 'users',
          key: 'id',
        },

        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      shipment_id: {
        type: Sequelize.STRING(21),
        allowNull: false,

        references: {
          model: 'shipments',
          key: 'id',
        },

        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      status: {
        type: Sequelize.ENUM(...Object.values(COURIER_BAG_STATUS)),
        allowNull: false,
        defaultValue: 'assigned',
      },

      accepted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      delivering_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      delivered_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      cancelled_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      added_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },

      removed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('courier_bag', ['courier_id']);
    await queryInterface.addIndex('courier_bag', ['shipment_id']);
    await queryInterface.addIndex('courier_bag', ['courier_id', 'removed_at'], {
      name: 'courier_bag_courier_active_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('courier_bag');
  },
};
