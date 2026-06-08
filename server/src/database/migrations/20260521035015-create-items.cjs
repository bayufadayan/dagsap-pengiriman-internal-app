'use strict';

const { ITEM_TYPE, ITEM_STATUS } = require('#constants/enums.constants');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('items', {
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
        comment: 'Denormalisasi ringan agar query item per shipment lebih mudah',
      },
      recipient_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'recipients',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      item_code: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },
      item_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      item_type: {
        type: Sequelize.ENUM(...Object.values(ITEM_TYPE)),
        allowNull: false,
        defaultValue: ITEM_TYPE.PACKAGE,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      img_item_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      img_qrcode_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      is_round_trip: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: Sequelize.ENUM(...Object.values(ITEM_STATUS)),
        allowNull: false,
        defaultValue: ITEM_STATUS.PENDING,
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

    await queryInterface.addIndex('items', ['shipment_id'], {
      name: 'idx_items_shipment',
    });
    await queryInterface.addIndex('items', ['recipient_id'], {
      name: 'idx_items_recipient',
    });
    await queryInterface.addIndex('items', ['item_code'], {
      name: 'idx_items_code',
    });
    await queryInterface.addIndex('items', ['status'], {
      name: 'idx_items_status',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('items');
  },
};
