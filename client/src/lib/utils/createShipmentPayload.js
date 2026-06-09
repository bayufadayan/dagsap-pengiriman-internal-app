let tempImageCounter = 0;

function trimOrEmpty(value) {
  return String(value ?? "").trim();
}

function normalizeItemType(value) {
  const upperValue = String(value || "DOCUMENT").toUpperCase();
  return upperValue === "PACKAGE" ? "PACKAGE" : "DOCUMENT";
}

export function generateTempImageId(itemType = "DOCUMENT", index = 1) {
  const prefix = normalizeItemType(itemType) === "PACKAGE" ? "PACK" : "DOCU";
  const timestamp = Date.now();
  tempImageCounter = (tempImageCounter + 1) % 10000;
  const order = String(index || tempImageCounter).padStart(2, "0");
  const counter = String(tempImageCounter).padStart(4, "0");

  return `${prefix}-${timestamp}-${order}-${counter}`;
}

export function collectShipmentItems(storeData) {
  return (storeData.routes || []).flatMap((route, routeIndex) =>
    (route.recipients || []).flatMap((recipient, recipientIndex) =>
      (recipient.items || []).map((item, itemIndex) => ({
        routeIndex,
        recipientIndex,
        itemIndex,
        item,
      })),
    ),
  );
}

export function collectShipmentImageFiles(storeData) {
  return collectShipmentItems(storeData)
    .filter(({ item }) => {
      if (!item?.image_file) return false;
      if (typeof File === "undefined") return true;
      return item.image_file instanceof File;
    })
    .map(({ item, itemIndex }) => ({
      tempId: item.temp_id || generateTempImageId(item.item_type, itemIndex + 1),
      file: item.image_file,
      item,
    }));
}

export function buildCreateShipmentPayload(storeData, uploadedImageUrls = {}) {
  return {
    title: trimOrEmpty(storeData.title),
    description: trimOrEmpty(storeData.description),
    routes: (storeData.routes || []).map((route) => ({
      office_location_id: route.office_location_id,
      notes: trimOrEmpty(route.notes),
      recipients: (route.recipients || []).map((recipient) => ({
        recipient_user_id: recipient.recipient_user_id,
        notes: trimOrEmpty(recipient.notes),
        items: (recipient.items || []).map((item) => {
          const imageUrl = uploadedImageUrls[item.temp_id];
          const payload = {
            item_name: trimOrEmpty(item.item_name),
            item_type: normalizeItemType(item.item_type),
            description: trimOrEmpty(item.description),
            is_round_trip: Boolean(item.is_round_trip),
          };

          if (imageUrl) {
            payload.img_item_url = imageUrl;
          }

          return payload;
        }),
      })),
    })),
  };
}
