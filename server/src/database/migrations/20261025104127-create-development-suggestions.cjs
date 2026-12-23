'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('development_suggestions', {
      id: { type: Sequelize.STRING(21), allowNull: false, primaryKey: true },
      submitted_by_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      title: { type: Sequelize.STRING(200), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      status: {
        type: Sequelize.ENUM('pending', 'reviewed', 'planned', 'closed'),
        allowNull: false,
        defaultValue: 'pending',
      },
      admin_notes: { type: Sequelize.TEXT, allowNull: true },
      reviewed_by_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      reviewed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    await queryInterface.addIndex('development_suggestions', [
      'submitted_by_id',
      'created_at',
    ]);
    await queryInterface.addIndex('development_suggestions', ['status', 'created_at']);
    await queryInterface.addIndex('development_suggestions', ['reviewed_by_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('development_suggestions');
  },
};
