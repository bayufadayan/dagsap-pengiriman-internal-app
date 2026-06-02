import { Op } from 'sequelize';
import db from '#database/models/index';

const { OfficeLocation } = db;

export const searchLocationsService = async (searchQuery) => {
  const locations = await OfficeLocation.findAll({
    where: {
      is_active: true, 
      [Op.or]: [
        { name: { [Op.like]: `%${searchQuery}%` } },
        { code: { [Op.like]: `%${searchQuery}%` } },
      ],
    },
    attributes: ['id', 'name', 'code', 'building', 'department'],
    limit: 10,
  });

  return locations;
};
