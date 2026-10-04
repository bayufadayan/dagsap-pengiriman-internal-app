export function getStatusDetails(status) {
  return STATUS_DETAILS[status] ?? { label: "Status belum tersedia", variant: "neutral" };
}

const STATUS_DETAILS = {
  pending: { label: "Menunggu diproses", variant: "waiting" },
  boxed: { label: "Sudah dikemas", variant: "waiting" },
  ready_for_pickup: { label: "Siap diambil", variant: "waiting" },
  on_the_way: { label: "Dalam perjalanan", variant: "transit" },
  in_transit: { label: "Dalam perjalanan", variant: "transit" },
  at_transit: { label: "Di lokasi transit", variant: "transit" },
  at_destination: { label: "Tiba di tujuan", variant: "arrived" },
  unboxed: { label: "Dikeluarkan dari box", variant: "arrived" },
  delivered: { label: "Sudah diterima", variant: "complete" },
  cancelled: { label: "Dibatalkan", variant: "cancelled" },
};

getStatusDetails("pending");