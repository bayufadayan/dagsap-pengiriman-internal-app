'use strict';
const { SHIPMENT_STATUS, SHIPMENT_CATEGORY } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipments', {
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
        comment: 'Kode/QR utama shipment, contoh SHP-20260615-001',
      },
      created_by_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'User aplikasi yang membuat data. Bisa sender, driver, PIC, atau admin',
      },
      shipment_category: {
        type: Sequelize.ENUM(...Object.values(SHIPMENT_CATEGORY)),
        allowNull: false,
        defaultValue: SHIPMENT_CATEGORY.DOCUMENT,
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
        comment: 'Pengirim jika terdaftar sebagai user aplikasi',
      },
      sender_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
        comment: 'Snapshot/manual nama pengirim. Berguna untuk urgent shipment oleh driver',
      },
      sender_phone: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },
      recipient_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Penerima jika terdaftar sebagai user aplikasi',
      },
      recipient_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
        comment: 'Nama penerima akhir. Bisa override dari nama user',
      },
      recipient_alias: {
        type: Sequelize.STRING(150),
        allowNull: true,
        comment: 'Alias atau nama panggilan penerima',
      },
      recipient_phone: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },
      origin_location_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      destination_location_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        comment: 'Tujuan akhir shipment, bukan tujuan pickup driver',
      },
      current_location_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Lokasi terakhir barang berdasarkan scan/tracking terbaru',
      },
      current_box_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'boxes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      current_driver_trip_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'driver_trips',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      status: {
        type: Sequelize.ENUM(...Object.values(SHIPMENT_STATUS)),
        allowNull: false,
        defaultValue: SHIPMENT_STATUS.PENDING,
      },
      is_round_trip: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      parent_shipment_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'Diisi jika shipment ini adalah pengiriman balik dari round trip',
      },
      img_qrcode_url: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      confirmed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      cancelled_at: {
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

    await queryInterface.addIndex('shipments', ['created_by_id']);
    await queryInterface.addIndex('shipments', ['sender_id']);
    await queryInterface.addIndex('shipments', ['recipient_id']);
    await queryInterface.addIndex('shipments', ['origin_location_id']);
    await queryInterface.addIndex('shipments', ['destination_location_id']);
    await queryInterface.addIndex('shipments', ['current_location_id']);
    await queryInterface.addIndex('shipments', ['current_box_id']);
    await queryInterface.addIndex('shipments', ['current_driver_trip_id']);
    await queryInterface.addIndex('shipments', ['status']);
    await queryInterface.addIndex('shipments', ['is_round_trip']);
    await queryInterface.addIndex('shipments', ['parent_shipment_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipments');
  },
};
