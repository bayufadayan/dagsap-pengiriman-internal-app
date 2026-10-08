'use strict';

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

      added_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      removed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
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
