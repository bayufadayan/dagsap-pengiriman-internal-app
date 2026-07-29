function generateItemCode() {
  const today = new Date();
  const datePart = `${today.getFullYear()}${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;
  const randomPart =
    Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  return `item-${datePart}-${randomPart}`;
}

export function createEmptyShipmentItem() {
  const itemCode = generateItemCode();

  return {
    id: itemCode,
    fieldName: `file-${itemCode}`,
    item_name: "",
    quantity: 1,
    description: "",
    imageFile: null,
    imagePreviewUrl: "",
  };
}

export function buildReturnShipmentItems(items = []) {
  return items.map((item) => ({
    item_name: item.item_name,
    quantity: Number(item.quantity) || 1,
    description: item.description || null,
    img_item_url: item.img_item_url || null,
  }));
}
