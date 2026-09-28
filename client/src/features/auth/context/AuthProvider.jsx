import { useState } from "react";

import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const isBootstrapping = false;

  const auth = {
    user,
    setUser,
    isBootstrapping,
  };

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
