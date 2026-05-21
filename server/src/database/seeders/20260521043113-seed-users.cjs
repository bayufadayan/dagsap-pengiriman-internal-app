/* eslint-disable no-unused-vars */
'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        fullname: 'Admin Application',
        email: 'admin@jnt-internal-dagsap.com',
        password: await bcrypt.hash('123456', 10),
        role: 'ADMIN',
        phone: '81234567890',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        fullname: 'Bayu Fadayan',
        email: 'bayufadayan@gmail.com',
        password: await bcrypt.hash('123456', 10),
        role: 'USER',
        phone: '85716042693',
        created_at: now,
        updated_at: now
      },
      {
        id: uuidv4(),
        fullname: 'Driver Bamsyah',
        email: 'driverbamsyah@gmail.com',
        password: await bcrypt.hash('123456', 10),
        role: 'DRIVER',
        phone: '83210938475',
        created_at: now,
        updated_at: now
      },
    ]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  }
};
