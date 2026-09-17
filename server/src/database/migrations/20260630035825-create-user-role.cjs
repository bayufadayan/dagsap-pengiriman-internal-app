'use strict';

const { ROLE } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_roles', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },

      user_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
        comment: 'User pemilik role',
      },

      role: {
        type: Sequelize.ENUM(...Object.values(ROLE)),
        allowNull: false,
        comment: 'Role yang dimiliki user, misalnya user, pic, driver, admin',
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

    await queryInterface.addIndex('user_roles', ['user_id']);
    await queryInterface.addIndex('user_roles', ['role']);

    await queryInterface.addIndex('user_roles', ['user_id', 'role'], {
      unique: true,
      name: 'user_roles_user_id_role_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('user_roles');
  },
};
