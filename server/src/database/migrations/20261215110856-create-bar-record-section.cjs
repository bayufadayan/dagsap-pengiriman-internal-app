'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bar_record_section', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      record_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_record', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      section_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_section', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      response_role_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_role', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      response_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'bar_record_response', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      report: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      recommendation: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      sort_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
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
    await queryInterface.addIndex('bar_record_section', ['record_id', 'section_id'], {
      unique: true,
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('bar_record_section');
  },
};
