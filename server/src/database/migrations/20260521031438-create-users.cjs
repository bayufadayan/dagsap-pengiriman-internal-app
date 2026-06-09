'use strict';

const { ROLE } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      employee_id: {
        type: Sequelize.STRING(50),
        allowNull: true,
        unique: true,
        comment: 'NIK / ID Karyawan internal perusahaan',
      },
      fullname: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true,
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      role: {
        type: Sequelize.ENUM(...Object.values(ROLE)),
        allowNull: false,
        defaultValue: 'USER',
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      position_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'positions',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      default_location_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'office_locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      reset_password_token: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      reset_password_expires: {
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

    await queryInterface.addIndex('users', ['role'], { name: 'idx_users_role' });
    await queryInterface.addIndex('users', ['position_id'], { name: 'idx_users_position' });
    await queryInterface.addIndex('users', ['default_location_id'], {
      name: 'idx_users_default_location',
    });
    await queryInterface.addIndex('users', ['is_active'], { name: 'idx_users_is_active' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
