import api from "../src/lib/api/client";

export function installHistoryFixtures() {
  const location = { id: "test-origin", code: "BGR", name: "Lokasi asal pengujian" };
  const destination = { id: "test-destination", code: "JKT", name: "Lokasi tujuan pengujian" };
  const now = new Date();
  const earlier = new Date(now.getTime() - 86400000).toISOString();
  const box = {
    id: "test-box",
    code: "BOX-FIXTURE-001",
    name: "Box fixture pengujian dengan nama panjang untuk pemeriksaan layout",
    status: "completed",
    shipment_count: 2,
    location,
    destination_location: destination,
    completed_at: now.toISOString(),
  };
  const shipment = {
    id: "test-shipment",
    code: "SHP-FIXTURE-001",
    category: "document",
    status: "at_destination",
    sender: { name: "Pengirim fixture" },
    recipient: { name: "Penerima fixture dengan nama panjang", alias: "Alias pengujian" },
    items: [{ id: 1, name: "Item pengujian", quantity: 2 }],
    added_at: earlier,
    removed_at: now.toISOString(),
  };
  const trip = {
    id: "test-trip",
    code: "TRIP-FIXTURE-001",
    my_role: "kenek",
    status: "completed",
    trip_type: "standard",
    departed_at: earlier,
    arrived_at: now.toISOString(),
    completed_at: now.toISOString(),
  };
  const page = (number = 1) => ({ page: Number(number), limit: 10, totalData: 21, totalPage: 3 });
  window.historyTestRequests = [];
  api.defaults.adapter = async (config) => {
    window.historyTestRequests.push({ url: config.url, params: config.params });
    await new Promise((resolve) => window.setTimeout(resolve, 120));
    if (config.params?.q === "error") throw { response: { status: 500 } };
    const empty = config.params?.q === "empty";
    let data;
    if (config.url === "/boxes/history")
      data = {
        location,
        outgoing: { rows: empty ? [] : [box], pagination: page(config.params.outgoing_page) },
        incoming: {
          rows: empty ? [] : [{ ...box, id: "test-incoming", code: "BOX-FIXTURE-INCOMING" }],
          pagination: page(config.params.incoming_page),
        },
      };
    else if (config.url === "/driver-trips/history")
      data = {
        rows: empty
          ? []
          : [
              {
                trip,
                driver: { name: "Driver fixture" },
                kenek: { name: "Kenek fixture" },
                box: { ...box, status: "arrived" },
                delivery_proof: null,
              },
            ],
        pagination: page(config.params.page),
      };
    else if (config.url === "/courier/history")
      data = {
        rows: empty
          ? []
          : [0, 1, 2, 3].map((index) => ({
              ...shipment,
              courier_bag_id: index + 1,
              bag_status: "delivered",
              shipment_status: "at_destination",
              destination_location: destination,
              delivered_at: index < 2 ? now.toISOString() : earlier,
              delivering_at: earlier,
              delivery_proof:
                index >= 2
                  ? {
                      file_url: new URL(
                        index === 3 ? "/test/missing-proof.jpg" : "/test/proof-fixture.svg",
                        window.location.origin,
                      ).href,
                    }
                  : null,
            })),
        pagination: page(config.params.page),
      };
    else if (config.url.includes("/shipments")) data = { box, shipments: [shipment] };
    else throw new Error(`Unexpected test request: ${config.url}`);
    return { status: 200, statusText: "OK", config, headers: {}, data: { success: true, data } };
  };
}
