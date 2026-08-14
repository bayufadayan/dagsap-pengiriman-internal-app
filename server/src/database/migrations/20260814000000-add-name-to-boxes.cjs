'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('boxes', 'name', {
      type: Sequelize.STRING(120),
      allowNull: true,
      after: 'code',
      comment: 'Nama box yang dapat diubah oleh PIC',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('boxes', 'name');
  },
};
