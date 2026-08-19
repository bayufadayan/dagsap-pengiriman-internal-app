'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('boxes', 'destination_location_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'locations',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
      after: 'location_id',
      comment: 'Lokasi tujuan box yang ditentukan PIC saat box dibuat',
    });

    await queryInterface.addIndex('boxes', ['destination_location_id']);
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('boxes', ['destination_location_id']);
    await queryInterface.removeColumn('boxes', 'destination_location_id');
  },
};
