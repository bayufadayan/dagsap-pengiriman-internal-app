'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipment_items', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      shipment_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      position: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      item_code: {
        type: Sequelize.STRING(80),
        allowNull: true,
        unique: true,
        comment: 'Kode/QR item jika scan dilakukan per barang',
      },
      item_name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      img_item_url: {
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

    await queryInterface.addIndex('shipment_items', ['shipment_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipment_items');
  },
};
