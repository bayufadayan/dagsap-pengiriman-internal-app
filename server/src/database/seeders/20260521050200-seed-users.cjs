'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const { generateCompactId } = await import('#shared/utils/id-generator');

    // Get location IDs
    const locations = await queryInterface.sequelize.query(
      'SELECT id, code FROM locations',
      {
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    const locMap = {};
    locations.forEach((l) => {
      locMap[l.code] = l.id;
    });

    const password = await bcrypt.hash('123456', 10);

    const users = [
      // Super Admin (1 Akun Dummy)
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-001',
        name: 'Admin SPID Akundummy',
        email: 'admin@spid.com',
        password,
        role: 'super_admin',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['STL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },

      // User (4 Akun Dummy)
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-002',
        name: 'Budi Santoso Akundummy',
        email: 'user.satu@spid.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['STL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-003',
        name: 'Siti Wijaya Akundummy',
        email: 'user.dua@spid.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['BTL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-004',
        name: 'Wati Kusuma Akundummy',
        email: 'user.tiga@spid.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['BBL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-005',
        name: 'Hendra Kurniawan Akundummy',
        email: 'user.empat@spid.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['GW'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },

      // PIC (4 Akun Dummy)
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-006',
        name: 'Ali Santoso Akundummy',
        email: 'pic.satu@spid.com',
        password,
        role: 'pic',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['STL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-007',
        name: 'Ani Wijaya Akundummy',
        email: 'pic.dua@spid.com',
        password,
        role: 'pic',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['BTL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-008',
        name: 'Tono Kusuma Akundummy',
        email: 'pic.tiga@spid.com',
        password,
        role: 'pic',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['BBL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-009',
        name: 'Rudi Kurniawan Akundummy',
        email: 'pic.empat@spid.com',
        password,
        role: 'pic',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['GW'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },

      // Driver (4 Akun Dummy)
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-010',
        name: 'Edo Santoso Akundummy',
        email: 'driver.satu@spid.com',
        password,
        role: 'driver',
        phone: '',
        position: 'Driver',
        default_location_id: locMap['STL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-011',
        name: 'Dika Wijaya Akundummy',
        email: 'driver.dua@spid.com',
        password,
        role: 'driver',
        phone: '',
        position: 'Driver',
        default_location_id: locMap['BTL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-012',
        name: 'Roni Kusuma Akundummy',
        email: 'driver.tiga@spid.com',
        password,
        role: 'driver',
        phone: '',
        position: 'Driver',
        default_location_id: locMap['BBL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-013',
        name: 'Sari Kurniawan Akundummy',
        email: 'driver.empat@spid.com',
        password,
        role: 'driver',
        phone: '',
        position: 'Driver',
        default_location_id: locMap['GW'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },

      // Multi-role test account: default PIC, bisa switch ke USER
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-014',
        name: 'Multi Role PIC User Akundummy',
        email: 'multi.pic.user@spid.com',
        password,
        role: 'pic',
        phone: '',
        position: 'Staff',
        default_location_id: locMap['GW'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('users', users);

    const userRoles = users.map((user) => ({
      id: uuidv4(),
      user_id: user.id,
      role: user.role,
      created_at: now,
      updated_at: now,
    }));

    const multiRoleUser = users.find(
      (user) => user.email === 'multi.pic.user@spid.com'
    );

    userRoles.push(
      {
        id: uuidv4(),
        user_id: multiRoleUser.id,
        role: 'user',
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        user_id: multiRoleUser.id,
        role: 'driver',
        created_at: now,
        updated_at: now,
      }
    );

    await queryInterface.bulkInsert('user_roles', userRoles);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('user_roles', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
