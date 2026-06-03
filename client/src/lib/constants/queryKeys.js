export const queryKeys = {
  users: {
    all: ["users"],
    me: ["users", "me"],
    search: (query) => ["users", "search", query],
  },

  locations: {
    all: ["locations"],
    search: (query) => ["locations", "search", query],
  },

  shipments: {
    all: ["shipments"],
    my: ["shipments", "my"],
    incoming: ["shipments", "incoming"],
    track: (code) => ["shipments", "track", code],
  },
};
