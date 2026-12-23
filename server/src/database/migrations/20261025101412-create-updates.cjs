'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('updates', {
      id: { type: Sequelize.STRING(21), allowNull: false, primaryKey: true },
      base_version: { type: Sequelize.STRING(7), allowNull: false },
      release_number: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      version: { type: Sequelize.STRING(30), allowNull: false },
      title: { type: Sequelize.STRING(200), allowNull: false },
      content: { type: Sequelize.JSON, allowNull: false },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'withdrawn'),
        allowNull: false,
        defaultValue: 'draft',
      },
      publish_at: { type: Sequelize.DATE(3), allowNull: true },
      created_by_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    await queryInterface.addIndex('updates', ['version'], {
      unique: true,
      name: 'updates_version_unique',
    });
    await queryInterface.addIndex('updates', ['base_version', 'release_number'], {
      unique: true,
      name: 'updates_base_release_unique',
    });
    await queryInterface.addIndex('updates', ['status', 'publish_at'], {
      name: 'updates_status_publish_at',
    });
    await queryInterface.addIndex('updates', ['created_by_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('updates');
  },
};
