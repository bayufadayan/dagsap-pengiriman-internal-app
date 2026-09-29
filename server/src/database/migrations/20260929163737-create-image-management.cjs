'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('image_management', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      source_type: {
        type: Sequelize.STRING(40),
        allowNull: false,
      },
      source_row_id: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      uploaded_by_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      image_url: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      file_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      external_full_path: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      mime_type: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      file_size: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        comment: 'Ukuran file dalam byte',
      },
      deleted_at: {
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

    await queryInterface.addIndex('image_management', ['deleted_at']);
    await queryInterface.addIndex('image_management', [
      'source_type',
      'source_row_id',
    ]);
    await queryInterface.addIndex('image_management', ['uploaded_by_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('image_management');
  },
};
