'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('shipment_items', 'position', {
      type: Sequelize.INTEGER,
      allowNull: true,
      after: 'shipment_id',
      comment: 'Urutan item sesuai urutan pada request pembuatan shipment',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('shipment_items', 'position');
  },
};
