'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.removeColumn('shipments', 'img_qrcode_url');
    await queryInterface.removeColumn('boxes', 'img_qrcode_url');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('shipments', 'img_qrcode_url', {
      type: Sequelize.TEXT,
      allowNull: true,
      after: 'parent_shipment_id',
    });

    await queryInterface.addColumn('boxes', 'img_qrcode_url', {
      type: Sequelize.TEXT,
      allowNull: true,
      after: 'status',
    });
  },
};
