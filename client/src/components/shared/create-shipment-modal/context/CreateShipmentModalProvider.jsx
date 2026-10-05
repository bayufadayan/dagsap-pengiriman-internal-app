import { useMemo, useState } from "react";

import { useAuth } from "@/features/auth/context/AuthContext";

import CreateShipmentModal from "../CreateShipmentModal";
import CreateShipmentModalContext from "./CreateShipmentModalContext";

export default function CreateShipmentModalProvider({ children, onSubmit }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [modalOptions, setModalOptions] = useState({});

  function openCreateShipmentModal(options = {}) {
    setModalOptions(options);
    setIsOpen(true);
  }

  function closeCreateShipmentModal() {
    setIsOpen(false);
    setModalOptions({});
  }

  const contextValue = useMemo(
    () => ({
      isCreateShipmentModalOpen: isOpen,
      openCreateShipmentModal,
      closeCreateShipmentModal,
    }),
    [isOpen],
  );

  return (
    <CreateShipmentModalContext.Provider value={contextValue}>
      {children}

      {isOpen && (
        <CreateShipmentModal
          show
          currentUser={modalOptions.currentUser ?? user}
          onClose={closeCreateShipmentModal}
          onSubmit={(payload) => {
            onSubmit?.(payload, modalOptions);
          }}
        />
      )}
    </CreateShipmentModalContext.Provider>
  );
}
