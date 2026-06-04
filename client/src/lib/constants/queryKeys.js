export const queryKeys = {
  users: {
    all: ["users"],
    me: ["users", "me"],
    list: (params) => ["users", "list", params],
    detail: (id) => ["users", id],
    search: (query) => ["users", "search", query],
  },

  locations: {
    all: ["locations"],
    list: (params) => ["locations", "list", params],
    detail: (id) => ["locations", id],
    search: (query) => ["locations", "search", query],
  },

  divisions: {
    all: ["divisions"],
    list: (params) => ["divisions", "list", params],
    detail: (id) => ["divisions", id],
    search: (query) => ["divisions", "search", query],
  },

  positions: {
    all: ["positions"],
    list: (params) => ["positions", "list", params],
    detail: (id) => ["positions", id],
    search: (query) => ["positions", "search", query],
  },

  shipments: {
    all: ["shipments"],
    list: (params) => ["shipments", "list", params],
    detail: (id) => ["shipments", id],
    my: ["shipments", "my"],
    incoming: ["shipments", "incoming"],
    track: (code) => ["shipments", "track", code],
  },

  driver: {
    dashboard: ["driver", "dashboard"],
    tasks: ["driver", "tasks"],
    taskDetail: (assignmentId) => ["driver", "tasks", assignmentId],
    history: ["driver", "history"],
    profile: ["driver", "profile"],
    available: ["driver", "available"],
  },

  dashboard: {
    admin: ["dashboard", "admin"],
    user: ["dashboard", "user"],
    driver: ["dashboard", "driver"],
  },

  admin: {
    monitoring: (params) => ["admin", "monitoring", params],
    assignments: (params) => ["admin", "assignments", params],
  },
};
