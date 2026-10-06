import { LockKeyhole, PackageCheck, Truck, Unlock, UserRound } from "lucide-react";

export const BOX_STATUS_CONFIG = {
  open: { label: "Terbuka", icon: Unlock },
  locked: { label: "Terkunci", icon: LockKeyhole },
  assigned: { label: "Siap dijemput", icon: UserRound },
  picked_up: { label: "Dibawa Driver", icon: Truck },
  completed: { label: "Selesai", icon: PackageCheck },
};
