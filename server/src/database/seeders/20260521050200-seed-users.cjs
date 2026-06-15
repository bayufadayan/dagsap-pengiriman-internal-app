'use strict';
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // Get position IDs
    const position = await queryInterface.sequelize.query('SELECT id, code FROM positions', {
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });
    const posMap = [];
    position.forEach((p) => {
      posMap[p.code] = p.id;
    });

    // Get location IDs
    const location = await queryInterface.sequelize.query('SELECT id, code FROM locations', {
      type: queryInterface.sequelize.QueryTypes.SELECT,
    });
    const locMap = [];
    location.forEach((l) => {
      locMap[l.code] = l.id;
    });

    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        employee_id: 'ADM001',
        name: 'Super Admin Demo',
        email: 'admin.demo@example.com',
        password: await bcrypt.hash('123456', 10),
        role: 'SUPER_ADMIN',
        phone: '',
        position_id: '10000000-0000-4000-8000-000000000001',
        default_location_id: '20000000-0000-4000-8000-000000000001',
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'USR001',
        name: 'User Jakarta Demo',
        email: 'user.jakarta@example.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '',
        position_id: '10000000-0000-4000-8000-000000000002',
        default_location_id: '20000000-0000-4000-8000-000000000001',
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'DRV001',
        name: 'Driver Demo',
        email: 'driver.demo@example.com',
        password: await bcrypt.hash('123456', 10),
        role: 'DRIVER',
        phone: '',
        position_id: '10000000-0000-4000-8000-000000000003',
        default_location_id: '20000000-0000-4000-8000-000000000001',
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'PIC001',
        name: 'PIC Jakarta Demo',
        email: 'pic.jakarta@example.com',
        password: await bcrypt.hash('123456', 10),
        role: 'PIC',
        phone: '',
        position_id: '10000000-0000-4000-8000-000000000004',
        default_location_id: '20000000-0000-4000-8000-000000000001',
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        employee_id: 'PIC002',
        name: 'PIC Bandung Demo',
        email: 'pic.bandung@example.com',
        password: await bcrypt.hash('123456', 10),
        role: 'PIC',
        phone: '',
        position_id: '10000000-0000-4000-8000-000000000004',
        default_location_id: '20000000-0000-4000-8000-000000000002',
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
