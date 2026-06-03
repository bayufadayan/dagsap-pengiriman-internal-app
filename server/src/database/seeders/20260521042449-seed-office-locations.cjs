'use strict';

const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('office_locations', [
      {
        id: uuidv4(),
        name: 'Kantor Pusat - Finance',
        code: 'KP-FIN',
        address: 'Jl. Raya Dagsap No. 1',
        building: 'Gedung Utama',
        floor: '2',
        room: 'Finance Room',
        department: 'Finance',
        notes: 'Area administrasi finance',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Kantor Pusat - HRD',
        code: 'KP-HRD',
        address: 'Jl. Raya Dagsap No. 1',
        building: 'Gedung Utama',
        floor: '2',
        room: 'HRD Room',
        department: 'Human Resource',
        notes: 'Area HRD',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Gudang Utama',
        code: 'GDG-UTM',
        address: 'Area Warehouse PT Dagsap Endura Eatore',
        building: 'Warehouse',
        floor: null,
        room: 'Gudang Utama',
        department: 'Warehouse',
        notes: 'Lokasi pickup dan penyimpanan barang',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'QC Lab',
        code: 'QC-LAB',
        address: 'Area Produksi PT Dagsap Endura Eatore',
        building: 'Production Area',
        floor: '1',
        room: 'QC Lab',
        department: 'Quality Control',
        notes: 'Area quality control',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Kantor Pusat - IT',
        code: 'KP-IT',
        address: 'Jl. Raya Dagsap No. 1',
        building: 'Gedung Utama',
        floor: '3',
        room: 'IT Room',
        department: 'Information Technology',
        notes: 'Area IT dan server room',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('office_locations', null, {});
  },
};
