'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('admin_delivery_proof_reviews', {
      id: { type: Sequelize.BIGINT.UNSIGNED, autoIncrement: true, allowNull: false, primaryKey: true },
      delivery_proof_id: {
        type: Sequelize.BIGINT.UNSIGNED, allowNull: false,
        references: { model: 'delivery_proofs', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      reviewed_by_id: {
        type: Sequelize.STRING(21), allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      decision: { type: Sequelize.ENUM('approved', 'rejected', 'replaced'), allowNull: false },
      reason: { type: Sequelize.TEXT, allowNull: false },
      replacement_proof_id: {
        type: Sequelize.BIGINT.UNSIGNED, allowNull: true,
        references: { model: 'delivery_proofs', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    await queryInterface.addIndex('admin_delivery_proof_reviews', ['delivery_proof_id', 'created_at']);
    await queryInterface.addIndex('admin_delivery_proof_reviews', ['reviewed_by_id']);
    await queryInterface.addIndex('admin_delivery_proof_reviews', ['replacement_proof_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('admin_delivery_proof_reviews');
  },
};
