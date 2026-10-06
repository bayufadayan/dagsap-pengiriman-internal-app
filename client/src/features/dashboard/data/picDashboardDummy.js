export const picManageDummy = {
  location: {
    id: "2026-1111111111111111",
    code: "HO",
    name: "Head Office",
  },

  boxes: {
    active: [
      {
        id: "2026-box000000000001",
        code: "BOX-261006-HO-001",
        name: "Dokumen Surabaya",
        status: "open",
        box_date: "2026-10-06",
        shipment_count: 3,
        destination_location: {
          id: "2026-2222222222222222",
          code: "SBY",
          name: "Surabaya",
        },
        driver_trip: null,
      },
      {
        id: "2026-box000000000002",
        code: "BOX-261006-HO-002",
        name: "Barang Bandung",
        status: "locked",
        box_date: "2026-10-06",
        shipment_count: 5,
        destination_location: {
          id: "2026-3333333333333333",
          code: "BDG",
          name: "Bandung",
        },
        driver_trip: null,
      },
      {
        id: "2026-box000000000003",
        code: "BOX-261006-HO-003",
        name: "Dokumen Bantul",
        status: "assigned",
        box_date: "2026-10-06",
        shipment_count: 4,
        destination_location: {
          id: "2026-4444444444444444",
          code: "BTL",
          name: "Bantul",
        },
        driver_trip: {
          id: "2026-trip00000000001",
          code: "TRIP-261006-HO-BTL-001",
          driver: {
            id: "2026-driver000000001",
            name: "Ahmad Fauzan",
            location: "BTL"
          },
        },
      },
    ],

    picked_up: [
      {
        id: "2026-box000000000004",
        code: "BOX-261006-HO-004",
        name: "Dokumen Plant",
        status: "picked_up",
        box_date: "2026-10-06",
        shipment_count: 2,
        destination_location: {
          id: "2026-5555555555555555",
          code: "PLANT",
          name: "Plant Bogor",
        },
        driver_trip: {
          id: "2026-trip00000000002",
          code: "TRIP-261006-HO-PLANT-001",
          driver: {
            id: "2026-driver000000002",
            name: "Rizky Pratama",
            location: "BTL"
          },
        },
      },
    ],

    completed: [],
  },

  incoming: {
    active: [
      {
        id: "2026-incoming00000001",
        code: "TRIP-261006-SBY-HO-001",
        trip_state: "on_the_way",
        departed_at: "2026-10-06T03:30:00.000Z",
        arrived_at: null,

        driver: {
          id: "2026-driver000000003",
          name: "Dimas Saputra",
        },

        from_location: {
          id: "2026-2222222222222222",
          code: "SBY",
          name: "Surabaya",
        },

        to_location: {
          id: "2026-1111111111111111",
          code: "HO",
          name: "Head Office",
        },

        box: {
          id: "2026-box000000000005",
          code: "BOX-261006-SBY-002",
          name: "Dokumen Head Office",
          status: "picked_up",
          shipment_count: 4,
        },
      },
      {
        id: "2026-incoming00000002",
        code: "TRIP-261006-BDG-HO-001",
        trip_state: "arrived",
        departed_at: "2026-10-06T01:00:00.000Z",
        arrived_at: "2026-10-06T04:10:00.000Z",

        driver: {
          id: "2026-driver000000004",
          name: "Budi Santoso",
        },

        from_location: {
          id: "2026-3333333333333333",
          code: "BDG",
          name: "Bandung",
        },

        to_location: {
          id: "2026-1111111111111111",
          code: "HO",
          name: "Head Office",
        },

        box: {
          id: "2026-box000000000006",
          code: "BOX-261006-BDG-001",
          name: "Sample Produk",
          status: "picked_up",
          shipment_count: 6,
        },
      },
    ],

    completed: [],
  },
};

export const picDestinationLocationsDummy = [
  ...picManageDummy.boxes.active,
  ...picManageDummy.boxes.picked_up,
].map((boxItem) => boxItem.destination_location);

export const picDriverMonitoringDummy = {
  location: picManageDummy.location,

  summary: {
    drivers: {
      total: 4,
      available: 2,
      busy: 2,
    },

    active_trips: {
      total: 2,
      assigned: 1,
      on_the_way: 1,
      arrived: 0,
    },
  },

  drivers: [
    {
      id: "2026-driver000000001",
      name: "Ahmad Fauzan",
      phone: "081234567890",
      position: "Driver",
      status: "busy",
      active_trip_count: 1,
      active_trips: [
        {
          id: "2026-trip00000000001",
          code: "TRIP-261006-HO-BTL-001",
          status: "assigned",
          trip_state: "assigned",
          box: {
            id: "2026-box000000000003",
            code: "BOX-261006-HO-003",
            name: "Dokumen Bantul",
            status: "assigned",
            shipment_count: 4,
          },
          from_location: picManageDummy.location,
          to_location: {
            id: "2026-4444444444444444",
            code: "BTL",
            name: "Bantul",
          },
          departed_at: null,
          arrived_at: null,
          completed_at: null,
          created_at: "2026-10-06T02:30:00.000Z",
        },
        {
          id: "2026-trip00000000002",
          code: "TRIP-261006-HO-BTL-002",
          status: "assigned",
          trip_state: "assigned",
          box: {
            id: "2026-box000000000003",
            code: "BOX-261006-HO-003",
            name: "Dokumen Bantul",
            status: "assigned",
            shipment_count: 4,
          },
          from_location: picManageDummy.location,
          to_location: {
            id: "2026-4444444444444444",
            code: "BTL",
            name: "Bantul",
          },
          departed_at: null,
          arrived_at: null,
          completed_at: null,
          created_at: "2026-10-07T02:30:00.000Z",
        },
      ],
    },
    {
      id: "2026-driver000000002",
      name: "Rizky Pratama",
      phone: "081234567891",
      position: "Driver",
      status: "busy",
      active_trip_count: 1,
      active_trips: [
        {
          id: "2026-trip00000000002",
          code: "TRIP-261006-HO-PLANT-001",
          status: "departed",
          trip_state: "on_the_way",
          box: {
            id: "2026-box000000000004",
            code: "BOX-261006-HO-004",
            name: "Dokumen Plant",
            status: "picked_up",
            shipment_count: 2,
          },
          from_location: picManageDummy.location,
          to_location: {
            id: "2026-5555555555555555",
            code: "PLANT",
            name: "Plant Bogor",
          },
          departed_at: "2026-10-06T03:45:00.000Z",
          arrived_at: null,
          completed_at: null,
          created_at: "2026-10-06T03:15:00.000Z",
        },
      ],
    },
    {
      id: "2026-driver000000003",
      name: "Andi Setiawan",
      phone: "081234567892",
      position: "Driver",
      status: "available",
      active_trip_count: 0,
      active_trips: [],
    },
    {
      id: "2026-driver000000004",
      name: "Fajar Nugraha",
      phone: "081234567893",
      position: "Driver",
      status: "available",
      active_trip_count: 0,
      active_trips: [],
    },
  ],

  pickup_cancellation_requests: [],
};

export const picShipmentQueueDummy = {
  location: picManageDummy.location,

  summary: {
    total: 4,
    ready_for_box: 3,
    ready_to_receive: 1,
  },

  ready_for_box: [
    {
      id: "2026-shipment0000001",
      code: "SPID-20261006-001",
      category: "document",
      status: "pending",

      sender: {
        id: "2026-user00000000001",
        name: "Siti Nurhaliza",
      },

      recipient: {
        id: "2026-user00000000002",
        name: "Dimas Saputra",
        alias: null,
      },

      origin_location: picManageDummy.location,

      destination_location: {
        id: "2026-2222222222222222",
        code: "SBY",
        name: "Surabaya",
      },

      current_location: picManageDummy.location,

      item_count: 1,

      items: [
        {
          id: 101,
          name: "Dokumen Invoice",
          quantity: 1,
          image_url: null,
        },
      ],

      notes: "Untuk bagian Finance",
      created_at: "2026-10-06T01:30:00.000Z",
    },
    {
      id: "2026-shipment0000002",
      code: "SPID-20261006-002",
      category: "goods",
      status: "pending",

      sender: {
        id: "2026-user00000000003",
        name: "Rudi Hartono",
      },

      recipient: {
        id: "2026-user00000000004",
        name: "Andi Setiawan",
        alias: null,
      },

      origin_location: picManageDummy.location,

      destination_location: {
        id: "2026-3333333333333333",
        code: "BDG",
        name: "Bandung",
      },

      current_location: picManageDummy.location,

      item_count: 2,

      items: [
        {
          id: 102,
          name: "Sample Produk",
          quantity: 3,
          image_url: null,
        },
        {
          id: 103,
          name: "Dokumen QC",
          quantity: 1,
          image_url: null,
        },
      ],

      notes: null,
      created_at: "2026-10-06T02:00:00.000Z",
    },
    {
      id: "2026-shipment0000003",
      code: "SPID-20261005-018",
      category: "document",
      status: "unboxed",

      sender: {
        id: "2026-user00000000005",
        name: "Budi Santoso",
      },

      recipient: {
        id: "2026-user00000000006",
        name: "Rizky Pratama",
        alias: null,
      },

      origin_location: {
        id: "2026-4444444444444444",
        code: "BTL",
        name: "Bantul",
      },

      destination_location: {
        id: "2026-2222222222222222",
        code: "SBY",
        name: "Surabaya",
      },

      current_location: picManageDummy.location,

      item_count: 1,

      items: [
        {
          id: 104,
          name: "Surat Jalan",
          quantity: 1,
          image_url: null,
        },
      ],

      notes: null,
      created_at: "2026-10-05T06:15:00.000Z",
    },
  ],

  ready_to_receive: [
    {
      id: "2026-shipment0000004",
      code: "SPID-20261005-020",
      category: "document",
      status: "unboxed",

      sender: {
        id: "2026-user00000000007",
        name: "Fajar Nugraha",
      },

      recipient: {
        id: "2026-user00000000008",
        name: "Muhamad Bayu",
        alias: "Bayu",
      },

      origin_location: {
        id: "2026-2222222222222222",
        code: "SBY",
        name: "Surabaya",
      },

      destination_location: picManageDummy.location,
      current_location: picManageDummy.location,

      item_count: 1,

      items: [
        {
          id: 105,
          name: "Dokumen Kontrak",
          quantity: 1,
          image_url: null,
        },
      ],

      notes: null,
      created_at: "2026-10-05T08:30:00.000Z",
    },
  ],
};

export const picBoxShipmentsDummy = {
  box: {
    id: "2026-box000000000001",
    code: "BOX-261006-HO-001",
    name: "Dokumen Surabaya",
    status: "open",

    location: picManageDummy.location,

    destination_location: {
      id: "2026-2222222222222222",
      code: "SBY",
      name: "Surabaya",
    },

    shipment_count: 2,
  },

  shipments: picShipmentQueueDummy.ready_for_box.slice(0, 2).map((shipment, index) => ({
    ...shipment,
    status: "boxed",
    added_at: `2026-10-06T02:${10 + index * 5}:00.000Z`,
    removed_at: null,
  })),
};
