'use strict';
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
      {
        id: generateCompactId(),
        employee_id: 'DUMMY-001',
        name: 'Admin SPID Akundummy',
        email: 'admin@spid-dagsap.com',
        password,
        role: 'super_admin',
        phone: '',
        position: 'SPID Applicarion Administrator',
        default_location_id: locMap['STL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },

      // User (Per lokasi)
      {
        id: generateCompactId(),
        employee_id: 'STL.001',
        name: 'Reza Rahadian',
        email: 'stl.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['STL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'BTL.001',
        name: 'Sujiwo Tejo',
        email: 'btl.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['BTL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'SBG.001',
        name: 'Cinta Laura',
        email: 'sbg.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['SBG'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'SRG.001',
        name: 'Dian Sastrowardoyo',
        email: 'srg.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['SRG'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'BKS.001',
        name: 'Angga Yunanda',
        email: 'bks.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['BKS'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'gw.001',
        name: 'Deddy Corbuzier',
        email: 'gw.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['GW'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'bbl.001',
        name: 'Billie Eilish',
        email: 'bbl.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['BBL'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'smr.001',
        name: 'Taylor Swift',
        email: 'smr.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['SMR'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'sby.001',
        name: 'Tom Holland',
        email: 'sby.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['SBY'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'lbk.001',
        name: 'Olivia Rodrigo',
        email: 'lbk.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['LBK'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'jbr.001',
        name: 'Tepe Prakoso',
        email: 'jbr.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['JBR'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'bdg.001',
        name: 'Min Seol Ah',
        email: 'bdg.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['BDG'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'bjm.001',
        name: 'Laura Basuki',
        email: 'bjm.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['BJM'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'lpg.001',
        name: 'Praz Teguh',
        email: 'lpg.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['LPG'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
      {
        id: generateCompactId(),
        employee_id: 'mdn.001',
        name: 'Komeng',
        email: 'mdn.001@spid-dagsap.com',
        password,
        role: 'user',
        phone: '',
        position: 'Staff SPID Dummy',
        default_location_id: locMap['MDN'],
        is_active: true,
        reset_password_token: null,
        reset_password_expires: null,
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('users', users);

    const userRoles = users.map((user) => ({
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
        user_id: multiRoleUser.id,
        role: 'user',
        created_at: now,
        updated_at: now,
      },
      {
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
