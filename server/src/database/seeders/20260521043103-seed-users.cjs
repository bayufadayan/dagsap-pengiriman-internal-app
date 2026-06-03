'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const positions = await queryInterface.sequelize.query(
      'SELECT id, code FROM positions',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const posMap = {};
    positions.forEach((p) => { posMap[p.code] = p.id; });

    const locations = await queryInterface.sequelize.query(
      'SELECT id, code FROM office_locations',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const locMap = {};
    locations.forEach((l) => { locMap[l.code] = l.id; });

    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        employee_id: 'EMP-001',
        fullname: 'Admin Application',
        email: 'admin@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'ADMIN',
        phone: '081234567890',
        position_id: posMap['IT-ADMIN'],
        default_location_id: locMap['KP-IT'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'EMP-002',
        fullname: 'Driver 1',
        email: 'driver1@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'DRIVER',
        phone: '083210938475',
        position_id: posMap['WH-DRIVER'],
        default_location_id: locMap['GDG-UTM'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'EMP-003',
        fullname: 'Driver 2',
        email: 'driver2@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'DRIVER',
        phone: '083210938476',
        position_id: posMap['WH-DRIVER'],
        default_location_id: locMap['GDG-UTM'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'EMP-004',
        fullname: 'Bayu Fadayan',
        email: 'bayufadayan@gmail.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '085716042693',
        position_id: posMap['IT-STAFF'],
        default_location_id: locMap['KP-IT'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'EMP-005',
        fullname: 'Muhamad User Dua',
        email: 'muhamaduserdua@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '085716042694',
        position_id: posMap['FIN-STAFF'],
        default_location_id: locMap['KP-FIN'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'EMP-006',
        fullname: 'Muhamad User Tiga',
        email: 'muhamadusertiga@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '085716042695',
        position_id: posMap['HR-STAFF'],
        default_location_id: locMap['KP-HRD'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
