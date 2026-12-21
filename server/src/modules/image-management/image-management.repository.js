import { Op } from 'sequelize';

import db from '#database/models/index';

const { ImageManagement } = db;

export const bulkCreateImages = async (images, transaction) => {
  return ImageManagement.bulkCreate(images, {
    validate: true,
    transaction,
  });
};

export const createImage = async (image, transaction) => {
  return ImageManagement.create(image, { transaction });
};

export const findAvailableImageForAttachment = async (
  imageId,
  sourceType,
  userId,
  transaction
) => {
  return ImageManagement.findOne({
    where: {
      id: imageId,
      source_type: sourceType,
      source_row_id: null,
      uploaded_by_id: userId,
      deleted_at: null,
    },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

export const detachImagesFromSource = async ({
  sourceType,
  sourceRowId,
  keepImageId,
  transaction,
}) => {
  const [updatedCount] = await ImageManagement.update(
    { source_row_id: null },
    {
      where: {
        source_type: sourceType,
        source_row_id: String(sourceRowId),
        id: { [Op.ne]: keepImageId },
      },
      transaction,
    }
  );

  return updatedCount;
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

export const findActiveImagesBySource = (sourceType, sourceRowId, transaction) =>
  ImageManagement.findAll({
    where: { source_type: sourceType, source_row_id: String(sourceRowId), deleted_at: null },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

export const listActiveImagesBySource = (sourceType, sourceRowId) =>
  ImageManagement.findAll({
    where: { source_type: sourceType, source_row_id: String(sourceRowId), deleted_at: null },
    order: [['id', 'ASC']],
  });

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
