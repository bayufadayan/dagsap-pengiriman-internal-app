/* eslint-disable no-unused-vars */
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
      },
      item_name: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      item_type: {
        type: Sequelize.STRING(50),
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
      img_barcode_url: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('shipment_items');
  },
};
