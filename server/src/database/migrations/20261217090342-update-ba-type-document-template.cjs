'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const rows = await queryInterface.sequelize.query(
      'SELECT id, template_url FROM ba_type',
      { type: Sequelize.QueryTypes.SELECT }
    );

    const templates = rows.map((row) => {
      const path = decodeURIComponent(new URL(row.template_url).pathname.split('/').pop());
      if (!path || path.length > 500)
        throw new Error(`Path template BA ${row.id} tidak valid`);
      return { id: row.id, path };
    });

    await queryInterface.addColumn('ba_type', 'is_document_template', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('ba_type', 'template_path', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });

    for (const { id, path } of templates) {
      await queryInterface.bulkUpdate(
        'ba_type',
        {
          is_document_template: true,
          template_path: path,
        },
        { id }
      );
    }
    await queryInterface.removeColumn('ba_type', 'template_url');
  },

  async down(queryInterface, Sequelize) {
    const rows = await queryInterface.sequelize.query(
      'SELECT id, template_path FROM ba_type',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (
      rows.length &&
      (!process.env.SDEE_VIEW_URL ||
        !process.env.SDEE_VIEW_TOKEN ||
        rows.some((row) => !row.template_path))
    ) {
      throw new Error(
        'Rollback memerlukan konfigurasi SDEE dan template untuk setiap Type BA.'
      );
    }
    await queryInterface.addColumn('ba_type', 'template_url', {
      type: Sequelize.STRING(500),
      allowNull: true,
    });

    for (const { id, template_path: path } of rows) {
      const encodedPath = path.split('/').map(encodeURIComponent).join('/');
      const url = `${process.env.SDEE_VIEW_URL.replace(/\/+$/, '')}/${encodedPath}?token=${encodeURIComponent(process.env.SDEE_VIEW_TOKEN)}`;
      await queryInterface.bulkUpdate('ba_type', { template_url: url }, { id });
    }
    await queryInterface.changeColumn('ba_type', 'template_url', {
      type: Sequelize.STRING(500),
      allowNull: false,
    });
    await queryInterface.removeColumn('ba_type', 'template_path');
    await queryInterface.removeColumn('ba_type', 'is_document_template');
  },
};
