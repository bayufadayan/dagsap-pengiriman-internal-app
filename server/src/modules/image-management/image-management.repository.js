import { Op } from 'sequelize';

import db from '#database/models/index';

const { ImageManagement } = db;

export const bulkCreateImages = async (images, transaction) => {
  return ImageManagement.bulkCreate(images, {
    validate: true,
    transaction,
  });
};

export const findActiveImagesByIdsAndUserId = async (imageIds, userId) => {
  return ImageManagement.findAll({
    where: {
      id: {
        [Op.in]: imageIds,
      },
      uploaded_by_id: userId,
      deleted_at: null,
    },
  });
};

export const markImagesAsDeleted = async (imageIds, deletedAt) => {
  return ImageManagement.update(
    {
      deleted_at: deletedAt,
    },
    {
      where: {
        id: {
          [Op.in]: imageIds,
        },
      },
    }
  );
};

export const attachImageToSource = async ({
  imageId,
  sourceType,
  sourceRowId,
  userId,
  transaction,
}) => {
  const [updatedCount] = await ImageManagement.update(
    {
      source_row_id: String(sourceRowId),
    },
    {
      where: {
        id: imageId,
        source_type: sourceType,
        source_row_id: null,
        uploaded_by_id: userId,
        deleted_at: null,
      },
      transaction,
    }
  );

  return updatedCount;
};

