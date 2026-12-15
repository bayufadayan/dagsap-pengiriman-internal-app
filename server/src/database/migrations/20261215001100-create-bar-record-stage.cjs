'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bar_record_stage', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      bar_record_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_record', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      bar_stage_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_stage', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      status: {
        type: Sequelize.ENUM('waiting', 'in_progress', 'completed'),
        allowNull: false,
        defaultValue: 'waiting',
      },
      started_at: { type: Sequelize.DATE, allowNull: true },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });

    await queryInterface.addIndex('bar_record_stage', ['bar_record_id', 'bar_stage_id'], {
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('bar_record_stage');
  },
};
