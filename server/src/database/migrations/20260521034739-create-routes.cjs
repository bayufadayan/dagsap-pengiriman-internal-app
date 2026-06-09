'use strict';

const { ROUTE_STATUS } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('routes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      shipment_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: {
          model: 'shipments',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      office_location_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'office_locations',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      route_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      status: {
        type: Sequelize.ENUM(...Object.values(ROUTE_STATUS)),
        allowNull: false,
        defaultValue: ROUTE_STATUS.PENDING,
      },
      receive_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Catatan destinasi / lokasi pengiriman',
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

    await queryInterface.addIndex('routes', ['shipment_id'], {
      name: 'idx_routes_shipment',
    });
    await queryInterface.addIndex('routes', ['office_location_id'], {
      name: 'idx_routes_location',
    });
    await queryInterface.addIndex('routes', ['status'], {
      name: 'idx_routes_status',
    });
    await queryInterface.addIndex('routes', ['shipment_id', 'route_order'], {
      name: 'idx_routes_shipment_order',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('routes');
  },
};
