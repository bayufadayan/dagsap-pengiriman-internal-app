'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ba_approval', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      ba_record_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'ba_record', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      ba_approval_flow_step_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'ba_approval_flow_step', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      status: {
        type: Sequelize.ENUM('waiting', 'pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'waiting',
      },
      decided_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addIndex(
      'ba_approval',
      ['ba_record_id', 'ba_approval_flow_step_id'],
      {
        unique: true,
        name: 'ba_approval_record_step_unique',
      }
    );
    await queryInterface.addIndex('ba_approval', ['ba_approval_flow_step_id', 'status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ba_approval');
  },
};
