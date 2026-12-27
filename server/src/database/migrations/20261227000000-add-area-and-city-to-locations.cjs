'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('locations', 'area', { type: Sequelize.STRING(150), allowNull: true });
    await queryInterface.addColumn('locations', 'city', { type: Sequelize.STRING(150), allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('locations', 'city');
    await queryInterface.removeColumn('locations', 'area');
  },
};
