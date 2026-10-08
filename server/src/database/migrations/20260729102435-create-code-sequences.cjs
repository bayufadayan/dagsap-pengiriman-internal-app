'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('code_sequences', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      entity_type: {
        type: Sequelize.STRING(30),
        allowNull: false,
      },
      location_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      sequence_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      last_number: {
        type: Sequelize.INTEGER.UNSIGNED,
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

    await queryInterface.addIndex(
      'code_sequences',
      ['entity_type', 'location_id', 'sequence_date'],
      {
        unique: true,
        name: 'code_sequences_entity_location_date_unique',
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('code_sequences');
  },
};
