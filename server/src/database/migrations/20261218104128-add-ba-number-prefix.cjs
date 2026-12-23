'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('ba_type', 'number_prefix', {
      type: Sequelize.STRING(80),
      allowNull: true,
    });
    await queryInterface.addColumn('ba_record', 'ba_number_sequence', {
      type: Sequelize.STRING(7),
      allowNull: true,
    });
    await queryInterface.sequelize.query(
      "UPDATE `ba_record` SET `ba_number_sequence` = `ba_number` WHERE `ba_number` REGEXP '^[0-9]{7}$'"
    );
    await queryInterface.addIndex('ba_record', ['ba_number_sequence'], {
      name: 'ba_record_number_sequence_unique',
      unique: true,
    });
  },

  async down(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT `id` FROM `ba_record` WHERE `ba_number_sequence` IS NOT NULL AND `ba_number` <> `ba_number_sequence` LIMIT 1'
    );
    if (rows.length) {
      throw new Error(
        'Rollback memerlukan penanganan nomor BA lengkap yang sudah tersimpan.'
      );
    }
    await queryInterface.removeIndex('ba_record', 'ba_record_number_sequence_unique');
    await queryInterface.removeColumn('ba_record', 'ba_number_sequence');
    await queryInterface.removeColumn('ba_type', 'number_prefix');
  },
};
