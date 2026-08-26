import { useEffect, useMemo, useRef, useState } from "react";

import imageCompression from "browser-image-compression";

import { getApiErrorMessage } from "@/utils/apiErrorMessage";

import { searchShipmentUsers } from "../api/shipmentLookupApi";
import { uploadShipmentItemImagesRequest } from "../api/shipmentApi";
import { useCreateShipmentMutation } from "./useShipmentMutations";
import { getLocationId, getLocationName } from "../utils/shipmentFormatters";
import { createEmptyShipmentItem } from "../utils/shipmentItems";
import { resolveShipmentDetailResponse } from "../utils/shipmentResponse";

/**
 * Functions:
 * - showError
 * - openAddItemModal
 * - openEditItemModal
 * - handleSaveItem
 * - removeItem
 * - clearItems
 * - resetForm
 * - validateForm
 * - uploadItemImages
 * - handleSubmit
 */

export default function useCreateShipmentForm(currentUser) {
  const createShipmentMutation = useCreateShipmentMutation();
  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [isOriginEditable, setIsOriginEditable] = useState(false);
  const [overrideOrigin, setOverrideOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [recipient, setRecipient] = useState(null);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [formError, setFormError] = useState("");
  const [toastError, setToastError] = useState("");
  const [isPreparingSubmission, setIsPreparingSubmission] = useState(false);
  const [createdShipment, setCreatedShipment] = useState(null);
  const [recipientPrefix, setRecipientPrefix] = useState("");
  const [recipientAlias, setRecipientAlias] = useState("");
  const [shipmentCategory, setShipmentCategoryState] = useState("document");
  const itemsRef = useRef(items);

  const originLocationName = getLocationName(currentUser, overrideOrigin);
  const originLocationId = getLocationId(currentUser, overrideOrigin);
  const itemsWithPhoto = useMemo(() => items.filter((item) => item.imageFile), [items]);
  const totalQuantity = useMemo(() => items.reduce((total, item) => total + (Number(item.quantity) || 0), 0), [items]);
  const canManageRecipient = Boolean(destination?.id);
  const canManageItems = Boolean(destination?.id && recipient?.id);
  const isSubmitting = isPreparingSubmission || createShipmentMutation.isPending;

  const searchUsersByDestination = useMemo(() => {
    const locationId = destination?.id;

    return async (keyword) => {
      return searchShipmentUsers(keyword, locationId);
    };
  }, [destination?.id]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.imagePreviewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(item.imagePreviewUrl);
        }
      });
    };
  }, []);

  function showError(message) {
    setFormError(message);
    setToastError(message);
  }

  function openAddItemModal() {
    if (!canManageItems) return;
    setEditingItem(createEmptyShipmentItem());
  }

  function openEditItemModal(item) {
    if (!canManageItems) return;
    setEditingItem(item);
  }

  function setShipmentCategory(nextCategory) {
    setShipmentCategoryState(nextCategory);

    if (nextCategory === "document") {
      setItems((current) => current.map((item) => ({ ...item, quantity: 1 })));
    }
  }

  function handleSaveItem(updatedItem) {
    const normalizedItem = shipmentCategory === "document" ? { ...updatedItem, quantity: 1 } : updatedItem;

    setItems((current) => {
      const exists = current.some((item) => item.id === normalizedItem.id);
      if (exists) {
        return current.map((item) => (item.id === normalizedItem.id ? normalizedItem : item));
      }
      return [...current, normalizedItem];
    });
    setEditingItem(null);
  }

  function removeItem(itemId) {
    setItems((current) => {
      const removedItem = current.find((item) => item.id === itemId);
      if (removedItem?.imagePreviewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(removedItem.imagePreviewUrl);
      }

      return current.filter((item) => item.id !== itemId);
    });
  }

  function clearItems() {
    setItems((current) => {
      current.forEach((item) => {
        if (item.imagePreviewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(item.imagePreviewUrl);
        }
      });

      return [];
    });
    setEditingItem(null);
  }

  function resetForm() {
    clearItems();
    setIsRoundTrip(false);
    setIsOriginEditable(false);
    setOverrideOrigin(null);
    setDestination(null);
    setRecipient(null);
    setNotes("");
    setFormError("");
    setToastError("");
    setCreatedShipment(null);
    setRecipientPrefix("");
    setRecipientAlias("");
    setShipmentCategoryState("document");
    createShipmentMutation.reset();
  }

  function validateForm() {
    if (!currentUser?.id) return "Data user login belum tersedia.";
    if (!originLocationId) {
      return "Lokasi asal belum tersedia. Pilih lokasi asal secara manual.";
    }
    if (!destination?.id) return "Pilih lokasi tujuan terlebih dahulu.";
    if (destination.id === originLocationId) {
      return "Lokasi tujuan tidak boleh sama dengan lokasi asal.";
    }
    if (!recipient?.id) return "Pilih penerima terlebih dahulu.";
    if (recipient.id === currentUser.id) {
      return "Penerima tidak boleh sama dengan pengirim.";
    }
    if (items.length === 0) {
      return `Tambahkan minimal satu ${shipmentCategory === "document" ? "dokumen" : "barang"}.`;
    }

    const emptyItem = items.find((item) => !item.item_name?.trim());
    if (emptyItem) {
      return `Nama ${shipmentCategory === "document" ? "dokumen" : "barang"} tidak boleh kosong.`;
    }

    const invalidQuantity = shipmentCategory === "goods" ? items.find((item) => Number(item.quantity) < 1) : null;
    if (invalidQuantity) return "Jumlah barang minimal 1.";

    return "";
  }

  async function uploadItemImages() {
    if (itemsWithPhoto.length === 0) return {};

    const formData = new FormData();
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };

    await Promise.all(
      itemsWithPhoto.map(async (item) => {
        try {
          const compressedFile = await imageCompression(item.imageFile, options);
          formData.append(item.fieldName, compressedFile);
        } catch (error) {
          console.error(`Gagal kompres foto ${item.item_name}:`, error);
          formData.append(item.fieldName, item.imageFile);
        }
      }),
    );

    return uploadShipmentItemImagesRequest(formData);
  }

  async function handleSubmit() {
    if (isSubmitting) return;

    const validationError = validateForm();
    if (validationError) {
      showError(validationError);
      return;
    }

    setFormError("");
    setToastError("");
    setIsPreparingSubmission(true);

    try {
      const uploadedUrls = await uploadItemImages();
      const payload = {
        shipment_category: shipmentCategory,
        sender_id: currentUser.id,
        sender_name: currentUser.name,
        sender_phone: currentUser.phone || null,
        recipient_id: recipient.id,
        recipient_name: recipientPrefix ? `${recipientPrefix} ${recipient.name}` : recipient.name,
        recipient_alias: recipientAlias
          ? [recipientPrefix, recipientAlias].filter(Boolean).join(" ")
          : null,
        recipient_phone: recipient.phone || null,
        origin_location_id: originLocationId,
        destination_location_id: destination.id,
        is_round_trip: isRoundTrip,
        notes: notes.trim() || null,
        items: items.map((item) => ({
          item_name: item.item_name.trim(),
          quantity: shipmentCategory === "document" ? 1 : Number(item.quantity) || 1,
          description: item.description?.trim() || null,
          img_item_url: uploadedUrls[item.fieldName.trim()] || null,
        })),
      };
      const response = await createShipmentMutation.mutateAsync(payload);
      const shipment = resolveShipmentDetailResponse(response) || response?.data || response;

      setCreatedShipment(shipment);
    } catch (error) {
      showError(getApiErrorMessage(error, "Gagal membuat pengiriman. Silakan coba lagi."));
    } finally {
      setIsPreparingSubmission(false);
    }
  }

  return {
    isRoundTrip,
    setIsRoundTrip,
    isOriginEditable,
    setIsOriginEditable,
    overrideOrigin,
    setOverrideOrigin,
    destination,
    setDestination,
    recipient,
    setRecipient,
    notes,
    setNotes,
    items,
    editingItem,
    setEditingItem,
    formError,
    toastError,
    setToastError,
    isSubmitting,
    createdShipment,
    recipientPrefix,
    setRecipientPrefix,
    recipientAlias,
    setRecipientAlias,
    shipmentCategory,
    setShipmentCategory,
    originLocationName,
    originLocationId,
    itemsWithPhoto,
    totalQuantity,
    canManageRecipient,
    canManageItems,
    searchUsersByDestination,
    openAddItemModal,
    openEditItemModal,
    handleSaveItem,
    removeItem,
    clearItems,
    resetForm,
    handleSubmit,
  };
}
