import { z } from "zod";

export const shipmentFormSchema = z.object({
  title: z.string().min(3, "Judul pengiriman minimal 3 karakter"),
  description: z.string().optional(),
  is_round_trip: z.boolean(),
  routes: z
    .array(
      z.object({
        recipient_user_id: z.string().min(1, "Penerima wajib diisi"),
        recipient_name: z.string().optional(), // Hanya untuk display UI
        office_location_id: z.string().min(1, "Lokasi wajib diisi"),
        location_name: z.string().optional(), // Hanya untuk display UI
        notes: z.string().optional(),
      }),
    )
    .min(1, "Minimal harus ada 1 rute tujuan"),
  items: z
    .array(
      z.object({
        item_name: z.string().min(1, "Nama barang wajib diisi"),
        item_type: z.enum(["document", "package"]),
        description: z.string().optional(),
        image_file: z.any().optional(), // File tidak tervalidasi ketat di Zod FE, cukup keberadaannya
      }),
    )
    .min(1, "Minimal harus ada 1 barang"),
});
