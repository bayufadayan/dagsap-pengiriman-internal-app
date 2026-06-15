'use strict';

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
        type: Sequelize.ENUM(
          'created',
          'scanned_by_origin_pic',
          'added_to_box',
          'pickup_scanned_by_driver',
          'driver_destination_set',
          'departed',
          'arrived_at_location',
          'scanned_by_pic_at_location',
          'sorted_at_location',
          'forwarded_to_next_box',
          'arrived_at_destination',
          'handed_to_recipient',
          'confirmed_by_recipient',
          'return_requested',
          'return_shipment_created',
          'complaint_created',
          'status_changed',
          'cancelled'
        ),
        allowNull: false,
      },
      shipment_status: {
        type: Sequelize.STRING(40),
        allowNull: true,
        comment: 'Snapshot status shipment setelah event terjadi',
      },
      visibility: {
        type: Sequelize.ENUM('public', 'internal'),
        allowNull: false,
        defaultValue: 'public',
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

    await queryInterface.addIndex('shipment_tracking', ['shipment_id']);
    await queryInterface.addIndex('shipment_tracking', ['box_id']);
    await queryInterface.addIndex('shipment_tracking', ['driver_trip_id']);
    await queryInterface.addIndex('shipment_tracking', ['location_id']);
    await queryInterface.addIndex('shipment_tracking', ['from_location_id']);
    await queryInterface.addIndex('shipment_tracking', ['to_location_id']);
    await queryInterface.addIndex('shipment_tracking', ['actor_id']);
    await queryInterface.addIndex('shipment_tracking', ['event_type']);
    await queryInterface.addIndex('shipment_tracking', ['visibility']);
    await queryInterface.addIndex('shipment_tracking', ['created_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipment_tracking');
  },
};
