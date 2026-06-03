import { z } from "zod";

const routeSchema = z.object({
  recipient_user_id: z.string().min(1, "Penerima wajib dipilih."),
  office_location_id: z.string().min(1, "Lokasi tujuan wajib dipilih."),
  notes: z.string().optional(),
});

const itemSchema = z.object({
  item_name: z.string().min(1, "Nama barang wajib diisi."),
  item_type: z.enum(["document", "package"], {
    message: "Tipe barang tidak valid.",
  }),
  description: z.string().optional(),
  image_file: z.any().optional().nullable(),
});

export const shipmentFormSchema = z.object({
  title: z.string().min(3, "Judul pengiriman minimal 3 karakter."),
  description: z.string().optional(),
  is_round_trip: z.boolean(),
  routes: z.array(routeSchema).min(1, "Minimal tambahkan 1 rute tujuan."),
  items: z.array(itemSchema).min(1, "Minimal tambahkan 1 barang atau dokumen."),
});

export function getShipmentFormErrorStep(zodError) {
  const firstIssue = zodError?.issues?.[0];

  if (!firstIssue) return 1;

  const path = firstIssue.path || [];

  if (path.includes("title") || path.includes("description") || path.includes("is_round_trip")) {
    return 1;
  }

  if (path.includes("routes")) {
    return 2;
  }

  if (path.includes("items")) {
    return 3;
  }

  return 1;
}

export function getFirstZodErrorMessage(zodError, fallback = "Data belum valid.") {
  return zodError?.issues?.[0]?.message || fallback;
}
