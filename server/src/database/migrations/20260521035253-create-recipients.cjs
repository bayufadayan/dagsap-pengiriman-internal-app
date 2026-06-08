'use strict';

const { RECIPIENT_STATUS } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('recipients', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      route_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'routes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      name: {
        type: Sequelize.STRING(150),
        allowNull: false,
        comment: 'Nama penerima, bisa dari daftar user di lokasi tersebut',
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Ruangan / informasi tambahan penerima',
      },
      status: {
        type: Sequelize.ENUM(...Object.values(RECIPIENT_STATUS)),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      received_at: {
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

    await queryInterface.addIndex('recipients', ['route_id'], { name: 'idx_recipients_route' });
    await queryInterface.addIndex('recipients', ['status'], { name: 'idx_recipients_status' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('recipients');
  },
};
