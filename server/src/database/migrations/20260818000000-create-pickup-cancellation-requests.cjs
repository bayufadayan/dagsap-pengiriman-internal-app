'use strict';
const {
  PICKUP_CANCELLATION_STATUS,
} = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pickup_cancellation_requests', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      driver_trip_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: { model: 'driver_trips', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      trip_code: {
        type: Sequelize.STRING(80),
        allowNull: false,
      },
      box_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'boxes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      driver_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      origin_location_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'locations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      requested_by_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      reviewed_by_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(...Object.values(PICKUP_CANCELLATION_STATUS)),
        allowNull: false,
        defaultValue: PICKUP_CANCELLATION_STATUS.PENDING,
      },
      review_notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      requested_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      reviewed_at: {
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

    await queryInterface.addIndex('pickup_cancellation_requests', [
      'driver_trip_id',
    ]);
    await queryInterface.addIndex(
      'pickup_cancellation_requests',
      ['origin_location_id', 'status'],
      {
        name: 'pickup_cancellation_location_status_idx',
      }
    );
    await queryInterface.addIndex('pickup_cancellation_requests', [
      'driver_id',
    ]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('pickup_cancellation_requests');
  },
};
