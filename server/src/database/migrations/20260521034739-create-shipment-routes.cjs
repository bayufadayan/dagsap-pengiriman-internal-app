'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipment_routes', {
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
      recipient_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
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
        type: Sequelize.ENUM('PENDING', 'DELIVERED', 'RECEIVED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      receive_at: {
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

    await queryInterface.addIndex('shipment_routes', ['shipment_id'], { name: 'idx_routes_shipment' });
    await queryInterface.addIndex('shipment_routes', ['recipient_user_id'], { name: 'idx_routes_recipient' });
    await queryInterface.addIndex('shipment_routes', ['office_location_id'], { name: 'idx_routes_location' });
    await queryInterface.addIndex('shipment_routes', ['status'], { name: 'idx_routes_status' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipment_routes');
  },
};
