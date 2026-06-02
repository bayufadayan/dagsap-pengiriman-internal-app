export const ROLE_REDIRECT_PATH = {
  ADMIN: "/admin",
  DRIVER: "/driver",
  USER: "/user",
};

export function getRedirectPathByRole(role) {
  return ROLE_REDIRECT_PATH[role] || "/user";
}
