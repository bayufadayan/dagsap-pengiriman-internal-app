'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('shipments', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },
      shipment_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      creator_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_round_trip: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      current_route_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM(
          'PENDING',
          'DRIVER_ASSIGNED',
          'IN_TRANSIT',
          'PARTIAL_DELIVERED',
          'COMPLETED',
          'CANCELLED',
          'DELAYED',
          'FAILED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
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

    await queryInterface.addIndex('shipments', ['status'], { name: 'idx_shipments_status' });
    await queryInterface.addIndex('shipments', ['creator_user_id'], { name: 'idx_shipments_creator' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('shipments');
  },
};
