const dashboardPaths = {
  user: "/dashboard/user",
  pic: "/dashboard/pic",
  driver: "/dashboard/driver",
  courier: "/dashboard/courier",
  super_admin: "/admin/dashboard",
};

export function getDashboardPath(user) {
  let role = user.primary_role;

  if (user.navigation_mode === "menu_v2609") {
    const savedRole = localStorage.getItem(`activeMenuRole:${user.id}`);

    if (user.roles.includes(savedRole)) {
      role = savedRole;
    }
  }

  return dashboardPaths[role] ?? "/forbidden";
}
