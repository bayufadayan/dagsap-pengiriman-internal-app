'use strict';
const { DRIVER_TRIP_STATUS } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('driver_trips', {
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
        comment: 'Kode trip driver, contoh TRIP-20260615-001',
      },
      driver_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      box_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'boxes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        comment: 'Satu box hanya boleh dipickup satu kali',
      },
      from_location_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        comment: 'Lokasi asal pickup. Biasanya sama dengan boxes.location_id',
      },
      to_location_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment:
          'Tujuan driver jika diketahui saat pickup. Optional karena rute bisa lisan/tidak pasti',
      },
      status: {
        type: Sequelize.ENUM(...Object.values(DRIVER_TRIP_STATUS)),
        allowNull: false,
        defaultValue: DRIVER_TRIP_STATUS.PREPARING,
      },
      departed_at: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Setelah departed, box tidak boleh ditambah shipment baru',
      },
      arrived_at: {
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

    await queryInterface.addIndex('driver_trips', ['driver_id']);
    await queryInterface.addIndex('driver_trips', ['box_id'], {
      unique: true,
      name: 'driver_trips_box_unique',
    });
    await queryInterface.addIndex('driver_trips', ['from_location_id']);
    await queryInterface.addIndex('driver_trips', ['to_location_id']);
    await queryInterface.addIndex('driver_trips', ['status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('driver_trips');
  },
};
