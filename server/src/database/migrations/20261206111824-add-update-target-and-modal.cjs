'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('updates', 'target_location_ids', {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await queryInterface.addColumn('updates', 'modal_expires_at', {
      type: Sequelize.DATE(3),
      allowNull: true,
    });
    await queryInterface.addColumn('updates', 'modal_stopped_at', {
      type: Sequelize.DATE(3),
      allowNull: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('updates', 'modal_stopped_at');
    await queryInterface.removeColumn('updates', 'modal_expires_at');
    await queryInterface.removeColumn('updates', 'target_location_ids');
  },
};
