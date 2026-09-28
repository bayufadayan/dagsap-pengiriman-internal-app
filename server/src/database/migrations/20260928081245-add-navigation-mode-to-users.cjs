'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'navigation_mode', {
      type: Sequelize.ENUM('menu_v2609', 'menu_v2610'),
      allowNull: false,
      defaultValue: 'menu_v2609',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'navigation_mode');
  },
};
