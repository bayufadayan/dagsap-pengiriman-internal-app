export const ROLE_REDIRECT_PATH = {
  ADMIN: "/admin/dashboard",
  DRIVER: "/driver/dashboard",
  USER: "/user/dashboard",
};

export function getRedirectPathByRole(role) {
  return ROLE_REDIRECT_PATH[role] || "/user/dashboard";
}
