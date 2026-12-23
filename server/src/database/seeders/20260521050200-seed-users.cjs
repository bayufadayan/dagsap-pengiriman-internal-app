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

    const userData = [
      { employee_id: 'dummy-001', name: 'Super Admin SPID', email: 'admin@spid-dagsap.com', location: 'GW', roles: ['super_admin'] },

      // Sentul
      { employee_id: 'stl.001', name: 'Reza Rahadian', location: 'STL', roles: ['user'] },
      { employee_id: 'stl.002', name: 'Raffi Ahmad', location: 'STL', roles: ['user', 'pic'] },
      { employee_id: 'stl.003', name: 'Andre Taulany', location: 'STL', roles: ['user', 'driver'] },
      { employee_id: 'stl.004', name: 'Vincent Rompies', location: 'STL', roles: ['user', 'driver'] },

      // Bantul
      { employee_id: 'btl.001', name: 'Sujiwo Tejo', location: 'BTL', roles: ['user'] },
      { employee_id: 'btl.002', name: 'Sule', location: 'BTL', roles: ['user', 'pic'] },
      { employee_id: 'btl.003', name: 'Desta', location: 'BTL', roles: ['user', 'driver'] },

      // Surabaya
      { employee_id: 'sby.001', name: 'Tom Holland', location: 'SBY', roles: ['user'] },
      { employee_id: 'sby.002', name: 'Raditya Dika', location: 'SBY', roles: ['user', 'pic'] },
      { employee_id: 'sby.003', name: 'Vino G. Bastian', location: 'SBY', roles: ['user', 'driver'] },

      { employee_id: 'sbg.001', name: 'Cinta Laura', location: 'SBG', roles: ['user', 'pic'] },
      { employee_id: 'srg.001', name: 'Dian Sastrowardoyo', location: 'SRG', roles: ['user', 'pic'] },
      { employee_id: 'smr.001', name: 'Taylor Swift', location: 'SMR', roles: ['user', 'pic'] },
      { employee_id: 'mdn.001', name: 'Komeng', location: 'MDN', roles: ['user', 'pic'] },
      { employee_id: 'lbk.001', name: 'Olivia Rodrigo', location: 'LBK', roles: ['user', 'pic'] },

      // Lampung
      { employee_id: 'lpg.001', name: 'Praz Teguh', location: 'LPG', roles: ['user'] },
      { employee_id: 'lpg.002', name: 'Denny Cagur', location: 'LPG', roles: ['user', 'pic'] },
      { employee_id: 'lpg.003', name: 'Boris Bokir', location: 'LPG', roles: ['user', 'driver'] },

      // Jember
      { employee_id: 'jbr.001', name: 'Tepe Prakoso', location: 'JBR', roles: ['user'] },
      { employee_id: 'jbr.002', name: 'Ernest Prakasa', location: 'JBR', roles: ['user', 'pic'] },
      { employee_id: 'jbr.003', name: 'Tora Sudiro', location: 'JBR', roles: ['user', 'driver'] },

      // Banjarmasin
      { employee_id: 'bjm.001', name: 'Laura Basuki', location: 'BJM', roles: ['user'] },
      { employee_id: 'bjm.002', name: 'Raisa', location: 'BJM', roles: ['user', 'pic'] },
      { employee_id: 'bjm.003', name: 'Arie Kriting', location: 'BJM', roles: ['user', 'driver'] },

      // Bandung
      { employee_id: 'bdg.001', name: 'Min Seol Ah', location: 'BDG', roles: ['user'] },
      { employee_id: 'bdg.002', name: 'Reza Arap', location: 'BDG', roles: ['user', 'pic'] },
      { employee_id: 'bdg.003', name: 'Pandji Pragiwaksono', location: 'BDG', roles: ['user', 'driver'] },

      // Grand Wijaya, Batang, dan Balai Karantina Surabaya
      { employee_id: 'gw.001', name: 'Deddy Corbuzier', location: 'GW', roles: ['user', 'pic'] },
      { employee_id: 'bbl.001', name: 'Billie Eilish', location: 'BBL', roles: ['user'] },
      { employee_id: 'bbl.002', name: 'Anya Geraldine', location: 'BBL', roles: ['user', 'pic'] },
      { employee_id: 'bbl.003', name: 'Joko Anwar', location: 'BBL', roles: ['user', 'driver'] },
      { employee_id: 'bks.001', name: 'Angga Yunanda', location: 'BKS', roles: ['user', 'pic'] },
    ];

    const users = userData.map((user) => ({
      id: generateCompactId(),
      employee_id: user.employee_id,
      name: user.name,
      email: user.email ?? `${user.employee_id}@spid-dagsap.com`,
      password,
      role: user.roles[0],
      phone: '',
      position: user.roles[0] === 'super_admin' ? 'SPID Application Administrator' : 'Staff SPID Dummy',
      default_location_id: locMap[user.location],
      is_active: true,
      reset_password_token: null,
      reset_password_expires: null,
      created_at: now,
      updated_at: now,
    }));

    await queryInterface.bulkInsert('users', users);

    const userRoles = users.flatMap((user, index) =>
      userData[index].roles.map((role) => ({
        user_id: user.id,
        role,
        created_at: now,
        updated_at: now,
      }))
    );

    await queryInterface.bulkInsert('user_roles', userRoles);

    const executiveDriver = users.find((user) => user.employee_id === 'stl.004');
    await queryInterface.bulkInsert('driver_access', [{
      user_id: executiveDriver.id,
      access_key: 'executive_driver',
      created_at: now,
      updated_at: now,
    }]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('user_roles', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
