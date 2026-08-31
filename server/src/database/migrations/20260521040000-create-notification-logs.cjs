'use strict';
const { NOTIFICATION_LOG_TYPE } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('notification_logs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      receiver_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
        comment: 'User penerima notifikasi UI',
      },
      sender_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Actor pemicu notifikasi jika ada',
      },
      shipment_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      complaint_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'complaints',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      type: {
        type: Sequelize.ENUM(...Object.values(NOTIFICATION_LOG_TYPE)),
        allowNull: false,
        defaultValue: NOTIFICATION_LOG_TYPE.SYSTEM,
      },
      title: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      message: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      payload: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Data tambahan untuk UI. Contoh: { shipment_code, status, action_url }',
      },
      is_read: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      read_at: {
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

    await queryInterface.addIndex('notification_logs', ['receiver_id']);
    await queryInterface.addIndex('notification_logs', ['sender_id']);
    await queryInterface.addIndex('notification_logs', ['shipment_id']);
    await queryInterface.addIndex('notification_logs', ['complaint_id']);
    await queryInterface.addIndex('notification_logs', ['type']);
    await queryInterface.addIndex('notification_logs', ['is_read']);
    await queryInterface.addIndex('notification_logs', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('notification_logs');
  },
};
