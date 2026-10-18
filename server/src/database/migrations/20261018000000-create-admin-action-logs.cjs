'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('admin_action_logs', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      actor_user_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      on_behalf_of_user_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      action: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      entity_type: {
        type: Sequelize.STRING(60),
        allowNull: false,
      },
      entity_id: {
        type: Sequelize.STRING(80),
        allowNull: false,
      },
      before_data: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      after_data: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addIndex('admin_action_logs', ['actor_user_id']);
    await queryInterface.addIndex('admin_action_logs', ['on_behalf_of_user_id']);
    await queryInterface.addIndex('admin_action_logs', ['entity_type', 'entity_id']);
    await queryInterface.addIndex('admin_action_logs', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('admin_action_logs');
  },
};
