'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('item_condition_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      shipment_item_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'shipment_items',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      shipment_route_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'shipment_routes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      checked_by_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      condition_status: {
        type: Sequelize.ENUM('GOOD', 'DAMAGED', 'MISSING', 'SUSPECTED_DAMAGED'),
        allowNull: false,
        defaultValue: 'GOOD',
      },
      photo_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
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
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addIndex('item_condition_logs', ['shipment_item_id'], { name: 'idx_condlogs_item' });
    await queryInterface.addIndex('item_condition_logs', ['shipment_route_id'], { name: 'idx_condlogs_route' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('item_condition_logs');
  },
};
