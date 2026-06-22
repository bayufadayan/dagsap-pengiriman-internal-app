export const ROLE_REDIRECT_PATH = {
  super_admin: "/admin/dashboard",
  driver: "/driver/dashboard",
  user: "/user/dashboard",
  pic: "/pic/dashboard",
};

export function getRedirectPathByRole(role) {
  return ROLE_REDIRECT_PATH[role] || "/user/dashboard";
}
