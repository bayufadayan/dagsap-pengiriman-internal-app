'use strict';

const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('office_locations', [
      {
        id: uuidv4(),
        name: 'Kantor Pusat Grand Wijaya',
        code: 'KP-KGW',
        address: 'Jl. xxx, Jakarta Selatan',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Pabrik Sentul',
        code: 'FA-STL',
        address: 'Jl. Raya Sentul, Kabupaten Bogor',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Pabrik Batang',
        code: 'FA-BTG',
        address: 'Jl. xxx, Jawa Tengah',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Pabrik Bantul',
        code: 'FA-BTL',
        address: 'Jl. Raya Bantul, Bantul',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('office_locations', null, {});
  },
};
