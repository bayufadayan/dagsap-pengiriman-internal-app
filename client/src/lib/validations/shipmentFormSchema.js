import { z } from "zod";

const itemSchema = z.object({
  temp_id: z.string().optional(),
  item_name: z.string().trim().min(1, "Nama barang wajib diisi."),
  item_type: z.enum(["DOCUMENT", "PACKAGE"], {
    message: "Tipe barang tidak valid.",
  }),
  description: z.string().optional(),
  image_file: z.any().optional().nullable(),
  image_name: z.string().optional(),
  is_round_trip: z.boolean(),
});

const recipientSchema = z.object({
  temp_id: z.string().optional(),
  recipient_user_id: z.string().min(1, "Penerima wajib dipilih."),
  recipient_name: z.string().optional(),
  recipient_email: z.string().optional(),
  recipient_phone: z.string().optional(),
  notes: z.string().trim().min(1, "Ruangan/catatan penerima wajib diisi."),
  items: z.array(itemSchema).min(1, "Minimal tambahkan 1 barang untuk setiap penerima."),
});

const routeSchema = z.object({
  temp_id: z.string().optional(),
  office_location_id: z.string().min(1, "Lokasi tujuan wajib dipilih."),
  location_name: z.string().optional(),
  location_code: z.string().optional(),
  location_address: z.string().optional(),
  notes: z.string().optional(),
  recipients: z
    .array(recipientSchema)
    .min(1, "Minimal tambahkan 1 penerima pada setiap destinasi."),
});

export const shipmentStepOneSchema = z.object({
  title: z.string().trim().min(3, "Judul pengiriman minimal 3 karakter."),
  description: z.string().optional(),
});

export const shipmentStepTwoSchema = z.object({
  routes: z.array(routeSchema).min(1, "Minimal tambahkan 1 destinasi pengiriman."),
});

export const shipmentFormSchema = shipmentStepOneSchema.merge(shipmentStepTwoSchema);

export function validateShipmentStep(step, data) {
  if (step === 1) return shipmentStepOneSchema.safeParse(data);
  if (step === 2) return shipmentStepTwoSchema.safeParse(data);

  return shipmentFormSchema.safeParse(data);
}

export function getShipmentFormErrorStep(zodError) {
  const firstIssue = zodError?.issues?.[0];

  if (!firstIssue) return 1;

  const path = firstIssue.path || [];

  if (path.includes("title") || path.includes("description")) {
    return 1;
  }

  if (path.includes("routes")) {
    return 2;
  }

  return 1;
}

export function getFirstZodErrorMessage(zodError, fallback = "Data belum valid.") {
  return zodError?.issues?.[0]?.message || fallback;
}
