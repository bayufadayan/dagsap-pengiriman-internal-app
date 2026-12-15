'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bar_record', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      record_number: { type: Sequelize.STRING(20), allowNull: true, unique: true },
      auditor_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      branch_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: { model: 'locations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      visit_start_date: { type: Sequelize.DATEONLY, allowNull: true },
      visit_end_date: { type: Sequelize.DATEONLY, allowNull: true },
      bar_type_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'bar_type', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      current_stage_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'bar_stage', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      status: {
        type: Sequelize.ENUM('draft', 'in_progress', 'completed'),
        allowNull: false,
        defaultValue: 'draft',
      },
      submitted_at: { type: Sequelize.DATE, allowNull: true },
      completed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('bar_record');
  },
};
