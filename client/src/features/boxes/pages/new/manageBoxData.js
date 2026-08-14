export const MANAGE_TABS = [
  { id: "location", label: "Box Lokasi" },
  { id: "incoming", label: "Box Masuk" },
  { id: "plotting", label: "Plotting Driver" },
];

export const MANAGE_TAB_COUNTS = {
  location: 5,
  incoming: 10,
};

const createShipments = (prefix, names) =>
  names.map((name, index) => ({
    id: `${prefix}-${String(index + 1).padStart(3, "0")}`,
    code: `SHP-${prefix}-${String(index + 1).padStart(3, "0")}`,
    recipient: name,
    sender: ["Finance", "Human Capital", "Purchasing", "Warehouse"][index % 4],
    destination: ["Head Office", "Plant Sentul", "Gudang Barat", "Plant Cikarang"][index % 4],
    time: `${String(8 + index).padStart(2, "0")}:${index % 2 === 0 ? "15" : "40"}`,
    type: index % 3 === 0 ? "Dokumen" : "Paket",
  }));

export const READY_BOX_SHIPMENTS = createShipments("OUT", [
  "Rani Puspita",
  "Dimas Saputra",
  "Aulia Rahman",
  "Nadia Putri",
  "Rizky Maulana",
  "Sinta Dewi",
  "Fajar Pratama",
  "Maya Lestari",
]);

export const READY_RECEIVE_SHIPMENTS = createShipments("IN", [
  "Bayu Nugroho",
  "Indah Permata",
  "Arif Hidayat",
  "Novi Anggraini",
  "Yoga Prakoso",
  "Citra Amelia",
  "Galih Ramadhan",
  "Vina Oktavia",
]);

const box = (id, code, name, status, shipmentCount, extra = {}) => ({
  id,
  code,
  name,
  status,
  shipmentCount,
  date: "13 Agu 2026",
  dateCode: "260813",
  destination: "Gateway Jakarta",
  updatedAt: "10:24 WIB",
  shipments: createShipments(code.slice(-4), ["Rani Puspita", "Dimas Saputra", "Aulia Rahman"]).slice(
    0,
    Math.min(shipmentCount, 3),
  ),
  ...extra,
});

export const LOCATION_BOXES = {
  active: [
    box("loc-01", "BOX-JKT-0813-01", "Box Operasional 01", "open", 12),
    box("loc-02", "BOX-JKT-0813-02", "Box Operasional 02", "open", 8),
    box("loc-03", "BOX-JKT-0813-03", "Box Dokumen 03", "open", 16),
    box("loc-04", "BOX-JKT-0813-04", "Box Paket 04", "locked", 14),
    box("loc-05", "BOX-JKT-0813-05", "Box Operasional 05", "open", 5),
  ],
  pickedUp: [
    box("loc-06", "BOX-JKT-0813-06", "Box Sentul 06", "picked_up", 18, {
      driverId: "driver-raka",
      driverName: "Raka Prasetyo",
      destination: "Plant Sentul",
      updatedAt: "09:12 WIB",
    }),
    box("loc-07", "BOX-JKT-0813-07", "Box Cikarang 07", "picked_up", 11, {
      driverId: "driver-yoga",
      driverName: "Yoga Ramadhan",
      destination: "Plant Cikarang",
      updatedAt: "08:45 WIB",
    }),
  ],
  completed: [
    box("loc-08", "BOX-JKT-0812-08", "Box Sentul 08", "completed", 17, {
      driverName: "Asep Kurniawan",
      destination: "Plant Sentul",
      updatedAt: "Kemarin, 17:08",
    }),
    box("loc-09", "BOX-JKT-0812-09", "Box HO 09", "completed", 9, {
      driverName: "Ujang Suherman",
      destination: "Head Office",
      updatedAt: "Kemarin, 16:42",
    }),
  ],
};

export const INCOMING_BOXES = {
  arriving: [
    box("inc-01", "BOX-SNT-0813-04", "Box dari Sentul", "in_transit", 14, {
      driverId: "driver-yoga",
      driverName: "Yoga Ramadhan",
      destination: "Lokasi Jakarta",
      origin: "Plant Sentul",
      eta: "11:20 WIB",
    }),
    box("inc-02", "BOX-CKR-0813-02", "Box dari Cikarang", "arrived", 10, {
      driverId: "driver-raka",
      driverName: "Raka Prasetyo",
      destination: "Lokasi Jakarta",
      origin: "Plant Cikarang",
      updatedAt: "10:48 WIB",
    }),
  ],
  completed: [
    box("inc-03", "BOX-SNT-0813-01", "Box Sentul Diterima", "completed", 16, {
      driverName: "Asep Kurniawan",
      origin: "Plant Sentul",
      updatedAt: "08:32 WIB",
    }),
    box("inc-04", "BOX-HO-0813-05", "Box HO Diterima", "completed", 7, {
      driverName: "Ujang Suherman",
      origin: "Head Office",
      updatedAt: "09:06 WIB",
    }),
  ],
};

export const COMPLETED_BOX_HISTORY = {
  local: [
    ...LOCATION_BOXES.completed,
    box("hist-loc-01", "BOX-JKT-0811-03", "Box Cikarang 03", "completed", 13, {
      date: "11 Agu 2026",
      dateCode: "260811",
      driverName: "Budi Santoso",
      destination: "Plant Cikarang",
      updatedAt: "11 Agu, 16:18",
    }),
    box("hist-loc-02", "BOX-JKT-0810-06", "Box Head Office 06", "completed", 8, {
      date: "10 Agu 2026",
      dateCode: "260810",
      driverName: "Raka Prasetyo",
      destination: "Head Office",
      updatedAt: "10 Agu, 15:46",
    }),
  ],
  incoming: [
    ...INCOMING_BOXES.completed,
    box("hist-inc-01", "BOX-CKR-0812-07", "Box Cikarang Diterima", "completed", 12, {
      date: "12 Agu 2026",
      dateCode: "260812",
      driverName: "Yoga Ramadhan",
      origin: "Plant Cikarang",
      destination: "Jakarta Distribution Center",
      updatedAt: "12 Agu, 14:22",
    }),
    box("hist-inc-02", "BOX-HO-0811-02", "Box HO Diterima", "completed", 6, {
      date: "11 Agu 2026",
      dateCode: "260811",
      driverName: "Asep Kurniawan",
      origin: "Head Office",
      destination: "Jakarta Distribution Center",
      updatedAt: "11 Agu, 10:35",
    }),
  ],
};

export const DRIVERS = [
  { id: "driver-asep", name: "Asep Kurniawan", initials: "AK", vehicle: "B 9123 KIX", status: "available" },
  { id: "driver-ujang", name: "Ujang Suherman", initials: "US", vehicle: "B 8451 PRT", status: "available" },
  { id: "driver-budi", name: "Budi Santoso", initials: "BS", vehicle: "B 7742 KOP", status: "available" },
  { id: "driver-raka", name: "Raka Prasetyo", initials: "RP", vehicle: "B 6890 DGS", status: "busy", note: "Menuju lokasi" },
  { id: "driver-yoga", name: "Yoga Ramadhan", initials: "YR", vehicle: "B 9031 PTR", status: "busy", note: "Sedang mengantar" },
];

export const PLOTTING_BOXES = [
  box("plot-01", "BOX-JKT-0813-10", "Box Sentul 10", "locked", 15, { destination: "Plant Sentul" }),
  box("plot-02", "BOX-JKT-0813-11", "Box Sentul 11", "locked", 9, { destination: "Plant Sentul" }),
  box("plot-03", "BOX-JKT-0813-12", "Box Cikarang 12", "locked", 13, { destination: "Plant Cikarang" }),
  box("plot-04", "BOX-JKT-0813-13", "Box HO 13", "locked", 6, { destination: "Head Office" }),
  box("plot-05", "BOX-JKT-0813-14", "Box Barat 14", "open", 4, { destination: "Gudang Barat" }),
  box("plot-06", "BOX-JKT-0813-15", "Box Sentul 15", "open", 7, { destination: "Plant Sentul" }),
];

export const INITIAL_PLOTTING = {
  "driver-asep": ["plot-01", "plot-02"],
};

export const ALL_ACTIVE_BOXES = [...LOCATION_BOXES.active, ...PLOTTING_BOXES];
