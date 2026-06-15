'use strict';
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('locations', [
      {
        id: uuidv4(),
        name: 'Kantor Jakarta',
        code: 'JKT',
        type: 'office',
        address: 'Jakarta',
        phone: null,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Kantor Bandung',
        code: 'BDG',
        type: 'office',
        address: 'Bandung',
        phone: null,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Kantor Sentul',
        code: 'STL',
        type: 'office',
        address: 'Sentul',
        phone: null,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Depo Bogor',
        code: 'BGR',
        type: 'depot',
        address: 'Bogor',
        phone: null,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('locations', null, {});
  },
};
