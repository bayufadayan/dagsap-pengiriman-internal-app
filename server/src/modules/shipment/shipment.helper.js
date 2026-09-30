import { getNextShipmentNumber } from '#modules/code-sequence/code-sequence.repository';
import {
  attachImageToSource,
  findActiveImagesByIdsAndUserId,
} from '#modules/image-management/image-management.repository';
import { bulkCreateShipmentItems } from '#modules/shipment-item/shipment-item.repository';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { SHIPMENT_CATEGORY } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';

// --------- SERVICE HELPER ---------

export const generateShipmentCode = async (originLocation, transaction) => {
  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = dateParts.find((part) => part.type === 'year').value;
  const month = dateParts.find((part) => part.type === 'month').value;
  const day = dateParts.find((part) => part.type === 'day').value;
  const operationalDate = `${year}-${month}-${day}`;

  const sequenceNumber = await getNextShipmentNumber(
    originLocation.id,
    operationalDate,
    transaction
  );

  return (
    `${year.slice(-2)}${month}${day}-${originLocation.code}-` +
    String(sequenceNumber).padStart(3, '0')
  );
};

export const createShipmentItemsWithImages = async ({
  shipmentId,
  items,
  shipmentCategory,
  userId,
  transaction,
}) => {
  const imageIds = [];

  for (const item of items) {
    if (item.image_management_id != null) {
      imageIds.push(item.image_management_id);
    }
  }

  const images =
    imageIds.length > 0
      ? await findActiveImagesByIdsAndUserId(imageIds, userId)
      : [];

  const itemsToCreate = items.map((item) => {
    const image = images.find(
      (row) => Number(row.id) === item.image_management_id
    );

    return {
      item_name: item.item_name,
      quantity:
        shipmentCategory === SHIPMENT_CATEGORY.DOCUMENT ? 1 : item.quantity,
      description: item.description,
      img_item_url: image?.image_url ?? null,
    };
  });

  const createdItems = await bulkCreateShipmentItems(
    shipmentId,
    itemsToCreate,
    transaction
  );

  for (let index = 0; index < items.length; index++) {
    const imageId = items[index].image_management_id;

    if (imageId == null) {
      continue;
    }

    const updatedCount = await attachImageToSource({
      imageId,
      sourceType: IMAGE_SOURCE_TYPE.SHIPMENT_ITEM,
      sourceRowId: createdItems[index].id,
      userId,
      transaction,
    });

    if (updatedCount !== 1) {
      throw new AppError(
        `Gambar untuk item ke-${index + 1} tidak dapat digunakan`,
        400
      );
    }
  }
};
