export const IMAGE_SOURCE_TYPE = Object.freeze({
  SHIPMENT_ITEM: 'shipment_item',
  DELIVERY_PROOF: 'delivery_proof',
  EXECUTIVE_PICKUP_PROOF: 'executive_pickup_proof',
  USER_SIGNATURE: 'user_signature',
  BA_ATTACHMENT: 'ba_attachment',
});

export const FILE_SOURCE_TYPE = Object.freeze({
  BA_TEMPLATE: 'ba_template',
  BAR_SECTION_ATTACHMENT: 'bar_section_attachment',
});

export const BA_TEMPLATE_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export const IMAGE_MIME_EXTENSION = Object.freeze({
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
});

export const ALLOWED_IMAGE_SOURCE_TYPES = Object.values(IMAGE_SOURCE_TYPE).filter(
  (sourceType) => ![IMAGE_SOURCE_TYPE.USER_SIGNATURE, IMAGE_SOURCE_TYPE.BA_ATTACHMENT].includes(sourceType)
);
export const ALLOWED_FILE_SOURCE_TYPES = Object.values(FILE_SOURCE_TYPE);
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_IMAGE_FILES = 10;
export const MAX_DELETE_IMAGES = 50;
export const MAX_MANUAL_FILE_SIZE = 10 * 1024 * 1024;
