'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const positions = await queryInterface.sequelize.query('SELECT id, code FROM positions', {
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });
    const posMap = {};
    positions.forEach((p) => {
      posMap[p.code] = p.id;
    });

    const locations = await queryInterface.sequelize.query(
      'SELECT id, code FROM office_locations',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );
    const locMap = {};
    locations.forEach((l) => {
      locMap[l.code] = l.id;
    });

    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        employee_id: '9943.001',
        fullname: 'Admin',
        email: 'admin@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'ADMIN',
        phone: '081234567890',
        position_id: posMap['IT-ADMIN'],
        default_location_id: locMap['KP-KGW'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: '9943.002',
        fullname: 'Driver Niko',
        email: 'driver1@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'DRIVER',
        phone: '083210938475',
        position_id: posMap['WH-DRIVER'],
        default_location_id: locMap['FA-BTG'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: '9943.003',
        fullname: 'Driver Josh',
        email: 'driver2@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'DRIVER',
        phone: '083210938476',
        position_id: posMap['WH-DRIVER'],
        default_location_id: locMap['FA-STL'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: '9943.004',
        fullname: 'Bayu Fadayan',
        email: 'bayufadayan@gmail.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '085716042693',
        position_id: posMap['IT-STAFF'],
        default_location_id: locMap['FA-STL'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: '9943.005',
        fullname: 'John Doe',
        email: 'muhamaduserdua@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '085716042694',
        position_id: posMap['FIN-STAFF'],
        default_location_id: locMap['FA-BTL'],
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: '9943.006',
        fullname: 'Jenny',
        email: 'muhamadusertiga@spid.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '085716042695',
        position_id: posMap['HR-STAFF'],
        default_location_id: locMap['KP-KGW'],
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
