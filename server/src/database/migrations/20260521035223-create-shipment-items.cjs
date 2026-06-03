'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipment_items', {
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
      item_code: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },
      item_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      item_type: {
        type: Sequelize.ENUM('DOCUMENT', 'PACKAGE'),
        allowNull: false,
        defaultValue: 'PACKAGE',
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      img_item_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      img_qrcode_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'LOST', 'DAMAGED'),
        allowNull: false,
        defaultValue: 'PENDING',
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

    await queryInterface.addIndex('shipment_items', ['shipment_id'], { name: 'idx_items_shipment' });
    await queryInterface.addIndex('shipment_items', ['item_code'], { name: 'idx_items_code' });
    await queryInterface.addIndex('shipment_items', ['status'], { name: 'idx_items_status' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipment_items');
  },
};
