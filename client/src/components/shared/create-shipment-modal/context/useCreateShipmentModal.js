import { useContext } from "react";

import CreateShipmentModalContext from "./CreateShipmentModalContext";

export default function useCreateShipmentModal() {
  const context = useContext(CreateShipmentModalContext);

  if (!context) {
    throw new Error("useCreateShipmentModal harus digunakan di dalam CreateShipmentModalProvider.");
  }

  return context;
}
