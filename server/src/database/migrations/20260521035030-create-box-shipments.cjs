'use strict';
const { BOX_SHIPMENT_SOURCE } = require('#shared/constants/enum.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('box_shipments', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      box_id: {
        type: Sequelize.STRING(21),
        allowNull: false,
        references: {
          model: 'boxes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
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
      added_by_id: {
        type: Sequelize.STRING(21),
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        comment: 'PIC/driver/system yang memasukkan shipment ke box',
      },
      source: {
        type: Sequelize.ENUM(...Object.values(BOX_SHIPMENT_SOURCE)),
        allowNull: false,
        defaultValue: BOX_SHIPMENT_SOURCE.PIC_SCAN,
      },
      added_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      removed_at: {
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

    await queryInterface.addIndex('box_shipments', ['box_id']);
    await queryInterface.addIndex('box_shipments', ['shipment_id']);
    await queryInterface.addIndex('box_shipments', ['added_by_id']);
    await queryInterface.addIndex('box_shipments', ['box_id', 'shipment_id'], {
      unique: true,
      name: 'box_shipments_box_shipment_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('box_shipments');
  },
};
