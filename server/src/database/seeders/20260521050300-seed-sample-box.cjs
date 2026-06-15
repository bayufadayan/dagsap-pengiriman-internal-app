'use strict';

function formatDateOnly(date) {
  return date.toISOString().slice(0, 10);
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const today = formatDateOnly(now);

    await queryInterface.bulkInsert('boxes', [
      {
        id: '40000000-0000-4000-8000-000000000001',
        code: `BOX-JKT-${today.replace(/-/g, '')}`,
        location_id: '20000000-0000-4000-8000-000000000001',
        box_date: today,
        status: 'open',
        locked_at: null,
        picked_up_at: null,
        completed_at: null,
        notes: 'Sample box harian Jakarta. Di production, box ini sebaiknya dibuat otomatis oleh scheduler pukul 00:00.',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('boxes', {
      id: ['40000000-0000-4000-8000-000000000001'],
    });
  },
};
