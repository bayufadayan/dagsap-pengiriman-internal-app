'use strict';
const { SHIPMENT_TRACKING_EVENT } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipment_tracking', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      shipment_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      box_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: {
          model: 'boxes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      driver_trip_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: {
          model: 'driver_trips',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      location_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      from_location_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      to_location_id: {
        type: Sequelize.STRING(21),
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
        type: Sequelize.STRING(21),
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
        type: Sequelize.ENUM(...Object.values(SHIPMENT_TRACKING_EVENT)),
        allowNull: false,
      },
      title: {
        type: Sequelize.STRING(180),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      shipment_status: {
        type: Sequelize.STRING(40),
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
