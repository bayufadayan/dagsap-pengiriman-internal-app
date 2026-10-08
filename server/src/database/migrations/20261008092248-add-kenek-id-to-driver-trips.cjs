'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('driver_trips', 'kenek_id', {
      type: Sequelize.STRING(21),
      allowNull: true,
      defaultValue: null,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addIndex('driver_trips', ['kenek_id']);
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('driver_trips', 'kenek_id');
  },
};
