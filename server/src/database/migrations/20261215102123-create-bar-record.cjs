'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bar_record', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      type_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_type', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      auditor_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      location_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: { model: 'locations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      start_visit_date: { type: Sequelize.DATEONLY, allowNull: true },
      end_visit_date: { type: Sequelize.DATEONLY, allowNull: true },
      status: {
        type: Sequelize.ENUM(
          'DRAFT',
          'WAITING_RESPONSE',
          'WAITING_REVIEW',
          'WAITING_FINAL_SUBMIT',
          'COMPLETED'
        ),
        allowNull: false,
        defaultValue: 'DRAFT',
      },
      submitted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completed_at: {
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
  },
  async down(queryInterface) {
    await queryInterface.dropTable('bar_record');
  },
};
