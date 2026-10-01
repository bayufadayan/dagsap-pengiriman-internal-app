'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('shipments', 'share_token', {
      type: Sequelize.STRING(16),
      allowNull: true,
      defaultValue: null,
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('shipments', 'share_token');
  },
};
