function generateItemCode() {
    const today = new Date();
    const datePart = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;
    const randomPart = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    return `item-${datePart}-${randomPart}`;
}

export default function createEmptyItem() {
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
