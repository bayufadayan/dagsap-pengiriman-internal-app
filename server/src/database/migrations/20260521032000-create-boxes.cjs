'use strict';
const { BOXES_STATUS } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('boxes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      code: {
        type: Sequelize.STRING(80),
        allowNull: false,
        unique: true,
        comment: 'Kode/QR box harian, contoh BOX-JKT-20260615',
      },
      name: {
        type: Sequelize.STRING(120),
        allowNull: true,
        comment: 'Nama box yang dapat diubah oleh PIC',
      },
      location_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        comment: 'Lokasi asal box dibuat',
      },
      destination_location_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        comment: 'Lokasi tujuan box yang ditentukan PIC saat box dibuat',
      },
      box_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
        comment: 'Tanggal operasional box',
      },
      status: {
        type: Sequelize.ENUM(...Object.values(BOXES_STATUS)),
        allowNull: false,
        defaultValue: BOXES_STATUS.OPEN,
      },
      locked_at: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Waktu box dikunci, biasanya saat driver pickup/berangkat',
      },
      picked_up_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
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

    // await queryInterface.addIndex('boxes', ['location_id']);
    // await queryInterface.addIndex('boxes', ['box_date']);
    await queryInterface.addIndex('boxes', ['status']);
    await queryInterface.addIndex('boxes', ['destination_location_id']);
    // await queryInterface.addIndex('boxes', ['location_id', 'box_date'], {
    //   unique: true,
    //   name: 'boxes_location_date_unique',
    // });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('boxes');
  },
};
