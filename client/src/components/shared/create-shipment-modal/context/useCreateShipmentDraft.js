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
  return currentUser?.location ?? null;
}

export default function useCreateShipmentDraft(currentUser) {
  const defaultOrigin = useMemo(() => getDefaultOrigin(currentUser), [currentUser]);
  const [step, setStep] = useState(1);

  const [selectedOrigin, setSelectedOrigin] = useState(null);
  const origin = selectedOrigin ?? defaultOrigin;

  const [isOriginEditable, setIsOriginEditable] = useState(false);
  const [destination, setDestinationState] = useState(null);
  const [shipmentCategory, setShipmentCategoryState] = useState("document");
  const [recipientPrefix, setRecipientPrefix] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [recipientAlias, setRecipientAlias] = useState("");
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [notes, setNotes] = useState("");

  const isDocument = shipmentCategory === "document";

  const canContinueStepOne = Boolean(origin?.id && destination?.id);
  const canContinueStepTwo = Boolean(recipient?.id);
  const canSubmit = items.length > 0;

  function resetDraft() {
    setStep(1);
    setSelectedOrigin(null);
    setIsOriginEditable(false);
    setDestinationState(null);
    setShipmentCategoryState("document");
    setRecipientPrefix("");
    setRecipient(null);
    setRecipientAlias("");
    setItems([]);
    setEditingItem(null);
    setNotes("");
  }

  function setDestination(value) {
    setDestinationState(value);

    setRecipient(null);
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

  function buildPayload(uploadedImagesByItemId = {}) {
    return {
      shipment_category: shipmentCategory,

      sender_id: currentUser?.id ?? null,
      sender_name: currentUser?.name ?? "",
      sender_phone: currentUser?.phone ?? null,

      recipient_id: recipient?.id ?? null,
      recipient_name: recipientPrefix
        ? `${recipientPrefix} ${recipient?.name ?? ""}`
        : (recipient?.name ?? ""),
      recipient_alias: recipientAlias.trim()
        ? [recipientPrefix, recipientAlias.trim()].filter(Boolean).join(" ")
        : null,
      recipient_phone: recipient?.phone ?? null,

      origin_location_id: origin?.id,
      destination_location_id: destination?.id,

      is_round_trip: false,
      parent_shipment_id: null,

      notes: notes.trim() || null,

      items: items.map((item) => ({
        item_name: item.item_name.trim(),
        quantity: isDocument ? 1 : Number(item.quantity) || 1,
        description: item.description?.trim() || null,
        image_management_id: uploadedImagesByItemId[item.id]?.image_management_id ?? null,
      })),
    };
  }

  return {
    step,
    setStep,

    origin,
    setOrigin: setSelectedOrigin,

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

    resetDraft,

    openAddItem,
    openEditItem,
    closeItemEditor,
    saveItem,
    removeItem,

    buildPayload,
  };
}
