'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('scan_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      shipment_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      shipment_item_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'shipment_items',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      scanned_by_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      scan_type: {
        type: Sequelize.ENUM('VALIDATE', 'PICKUP', 'DELIVERY', 'ISSUE', 'RETURN'),
        allowNull: false,
      },
      scanned_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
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

    await queryInterface.addIndex('scan_logs', ['shipment_id'], { name: 'idx_scanlogs_shipment' });
    await queryInterface.addIndex('scan_logs', ['shipment_item_id'], { name: 'idx_scanlogs_item' });
    await queryInterface.addIndex('scan_logs', ['scanned_by_user_id'], { name: 'idx_scanlogs_scanner' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('scan_logs');
  },
};
