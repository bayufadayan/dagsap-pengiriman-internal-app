'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('bar_record_response', 'signature_url', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('bar_record_review', 'signature_url', { type: Sequelize.TEXT, allowNull: true });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('bar_record_review', 'signature_url');
    await queryInterface.removeColumn('bar_record_response', 'signature_url');
  },
};
