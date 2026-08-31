'use strict';
const { SHIPMENT_TRACKING_EVENT_TYPE } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipment_tracking', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      shipment_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      box_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'boxes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      driver_trip_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'driver_trips',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      location_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Lokasi tempat event terjadi',
      },
      from_location_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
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
        comment: 'Tujuan event jika diketahui. Optional',
      },
      actor_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'User yang melakukan aksi: PIC, driver, penerima, admin, dll',
      },
      event_type: {
        type: Sequelize.ENUM(...Object.values(SHIPMENT_TRACKING_EVENT_TYPE)),
        allowNull: false,
      },
      shipment_status: {
        type: Sequelize.STRING(40),
        allowNull: true,
        comment: 'Snapshot status shipment setelah event terjadi',
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE(3),
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE(3),
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addIndex('shipment_tracking', ['shipment_id']);
    await queryInterface.addIndex('shipment_tracking', ['box_id']);
    await queryInterface.addIndex('shipment_tracking', ['driver_trip_id']);
    await queryInterface.addIndex('shipment_tracking', ['location_id']);
    await queryInterface.addIndex('shipment_tracking', ['from_location_id']);
    await queryInterface.addIndex('shipment_tracking', ['to_location_id']);
    await queryInterface.addIndex('shipment_tracking', ['actor_id']);
    await queryInterface.addIndex('shipment_tracking', ['event_type']);
    await queryInterface.addIndex('shipment_tracking', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipment_tracking');
  },
};
