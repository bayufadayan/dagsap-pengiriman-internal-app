'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bar_record_section', {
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
      bar_section_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'bar_section', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      report: { type: Sequelize.TEXT, allowNull: true },
      recommendation: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });

    await queryInterface.addIndex(
      'bar_record_section',
      ['bar_record_id', 'bar_section_id'],
      { unique: true }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('bar_record_section');
  },
};
