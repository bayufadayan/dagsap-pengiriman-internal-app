import { useMemo, useState } from "react";

function createItemId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createEmptyShipmentItem() {
  return {
    id: createItemId(),
    item_name: "",
    quantity: 1,
    description: "",
    imageFile: null,
    imagePreviewUrl: "",
  };
}

function getDefaultOrigin(currentUser) {
  return (
    currentUser?.location?.name ||
    currentUser?.defaultLocation?.name ||
    currentUser?.default_location?.name ||
    currentUser?.location_name ||
    "Lokasi Anda"
  );
}

export default function useCreateShipmentDraft(currentUser) {
  const defaultOrigin = useMemo(() => getDefaultOrigin(currentUser), [currentUser]);
  const [step, setStep] = useState(1);
  const [origin, setOrigin] = useState(defaultOrigin);
  const [isOriginEditable, setIsOriginEditable] = useState(false);
  const [destination, setDestinationState] = useState("");
  const [shipmentCategory, setShipmentCategoryState] = useState("document");
  const [recipientPrefix, setRecipientPrefix] = useState("");
  const [recipient, setRecipient] = useState("");
  const [recipientAlias, setRecipientAlias] = useState("");
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [notes, setNotes] = useState("");
  const isDocument = shipmentCategory === "document";
  const canContinueStepOne = Boolean(destination.trim());
  const canContinueStepTwo = Boolean(recipient.trim());
  const canSubmit = items.length > 0;

  function setDestination(value) {
    setDestinationState(value);

    setRecipient("");
    setRecipientAlias("");
    setItems([]);
    setEditingItem(null);
  }

  function setShipmentCategory(nextCategory) {
    setShipmentCategoryState(nextCategory);

    if (nextCategory === "document") {
      setItems((current) =>
        current.map((item) => ({
          ...item,
          quantity: 1,
        })),
      );
    }
  }

  function openAddItem() {
    setEditingItem(createEmptyShipmentItem());
  }

  function openEditItem(item) {
    setEditingItem({
      ...item,
    });
  }

  function closeItemEditor() {
    setEditingItem(null);
  }

  function saveItem(updatedItem) {
    setItems((current) => {
      const exists = current.some((item) => item.id === updatedItem.id);
      if (!exists) {
        return [...current, updatedItem];
      }
      return current.map((item) => (item.id === updatedItem.id ? updatedItem : item));
    });

    setEditingItem(null);
  }

  function removeItem(itemId) {
    setItems((current) => current.filter((item) => item.id !== itemId));

    if (editingItem?.id === itemId) {
      setEditingItem(null);
    }
  }

  function buildPayload() {
    return {
      origin_name: origin.trim(),
      destination_name: destination.trim(),
      shipment_category: shipmentCategory,
      recipient: {
        name: recipient.trim(),
        prefix: recipientPrefix,
        alias: recipientAlias.trim(),
      },
      notes: notes.trim(),
      items,
    };
  }

  return {
    step,
    setStep,
    
    origin,
    setOrigin,

    isOriginEditable,
    setIsOriginEditable,

    destination,
    setDestination,

    shipmentCategory,
    setShipmentCategory,

    recipientPrefix,
    setRecipientPrefix,

    recipient,
    setRecipient,

    recipientAlias,
    setRecipientAlias,

    items,

    editingItem,
    setEditingItem,

    notes,
    setNotes,

    isDocument,

    canContinueStepOne,
    canContinueStepTwo,
    canSubmit,

    openAddItem,
    openEditItem,
    closeItemEditor,
    saveItem,
    removeItem,

    buildPayload,
  };
}
