'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('positions', [
      {
        id: uuidv4(),
        name: 'Staff User',
        code: 'STAFF_USER',
        description: 'User yang dapat membuat dan menerima pengiriman',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Driver',
        code: 'DRIVER',
        description: 'Pengantar barang antar lokasi',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Security',
        code: 'SECURITY',
        description: 'Penerima fisik awal sebelum diserahkan ke PIC/penerima',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('positions', null, {});
  },
};
