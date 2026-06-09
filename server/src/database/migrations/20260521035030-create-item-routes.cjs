'use strict';

const { ITEM_ROUTE_STATUS } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('item_routes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      item_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'items',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      route_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'routes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      is_scanned_pickup: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      pickup_scanned_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      pickup_scanned_by_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      is_scanned_delivery: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      delivery_scanned_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      delivery_scanned_by_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      status: {
        type: Sequelize.ENUM(...Object.values(ITEM_ROUTE_STATUS)),
        allowNull: false,
        defaultValue: ITEM_ROUTE_STATUS.PENDING,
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

    await queryInterface.addIndex('item_routes', ['item_id'], {
      name: 'idx_item_routes_item',
    });
    await queryInterface.addIndex('item_routes', ['route_id'], {
      name: 'idx_item_routes_route',
    });
    await queryInterface.addIndex('item_routes', ['status'], {
      name: 'idx_item_routes_status',
    });
    await queryInterface.addIndex('item_routes', ['item_id', 'route_id'], {
      name: 'uq_item_routes_item_route',
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('item_routes');
  },
};
