'use strict';

const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const divisions = await queryInterface.sequelize.query('SELECT id, code FROM divisions', {
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });

    const divMap = {};
    divisions.forEach((d) => {
      divMap[d.code] = d.id;
    });

    await queryInterface.bulkInsert('positions', [
      {
        id: uuidv4(),
        name: 'Staff IT',
        code: 'IT-STAFF',
        level: 1,
        division_id: divMap['IT'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Staff Finance',
        code: 'FIN-STAFF',
        level: 1,
        division_id: divMap['FIN'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Staff HR',
        code: 'HR-STAFF',
        level: 1,
        division_id: divMap['HR'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Driver Logistik',
        code: 'WH-DRIVER',
        level: 1,
        division_id: divMap['WH'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Admin Aplikasi',
        code: 'IT-ADMIN',
        level: 3,
        division_id: divMap['IT'],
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
