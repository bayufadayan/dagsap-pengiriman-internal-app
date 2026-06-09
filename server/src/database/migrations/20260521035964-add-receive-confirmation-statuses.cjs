'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(
        `ALTER TABLE routes
         MODIFY COLUMN status ENUM('PENDING','IN_PROGRESS','DELIVERED','RECEIVED','COMPLETED')
         NOT NULL DEFAULT 'PENDING'`,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE item_routes
         MODIFY COLUMN status ENUM('PENDING','SCANNED_PICKUP','SCANNED_DELIVERY','DELIVERED','RECEIVED')
         NOT NULL DEFAULT 'PENDING'`,
        { transaction }
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(
        `UPDATE routes SET status = 'RECEIVED' WHERE status = 'COMPLETED'`,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `UPDATE item_routes SET status = 'DELIVERED' WHERE status = 'RECEIVED'`,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE routes
         MODIFY COLUMN status ENUM('PENDING','IN_PROGRESS','DELIVERED','RECEIVED')
         NOT NULL DEFAULT 'PENDING'`,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `ALTER TABLE item_routes
         MODIFY COLUMN status ENUM('PENDING','SCANNED_PICKUP','SCANNED_DELIVERY','DELIVERED')
         NOT NULL DEFAULT 'PENDING'`,
        { transaction }
      );
    });
  },
};
