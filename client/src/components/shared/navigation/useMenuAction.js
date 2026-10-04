import useCreateShipmentModal from "@/components/shared/create-shipment-modal/useCreateShipmentModal";
import { MENU_ACTIONS } from "@/lib/constants/roleMenus";

export default function useMenuAction() {
  const { openCreateShipmentModal } = useCreateShipmentModal();

  function handleMenuAction(action, options = {}) {
    switch (action) {
      case MENU_ACTIONS.CREATE_SHIPMENT:
        openCreateShipmentModal({
          source: options.source,
        });
        break;

      default:
        console.warn(`Menu action tidak dikenali: ${action}`);
    }
  }

  return handleMenuAction;
}
