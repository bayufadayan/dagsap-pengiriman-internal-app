import { useEffect, useState } from "react";

import useToast from "@/components/ui/toast/useToast";
import { useAuth } from "@/features/auth/context/AuthContext";

import { isUpdateRead, markUpdateRead } from "../helper/updateReadStorage";

export default function UpdateReadButton({ updateId }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [read, setRead] = useState(() => isUpdateRead(user.id, updateId));
  useEffect(() => {
    const refresh = () => setRead(isUpdateRead(user.id, updateId));
    window.addEventListener("storage", refresh);
    window.addEventListener("spid:update-read", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("spid:update-read", refresh);
    };
  }, [user.id, updateId]);
  function acknowledge() {
    const persisted = markUpdateRead(user.id, updateId);
    setRead(true);
    if (!persisted)
      showToast({
        message: "Ditandai pada sesi ini. Penyimpanan browser tidak tersedia.",
        variant: "warning",
      });
  }
  return read ? (
    <span className="text-success" role="status">
      Sudah dibaca
    </span>
  ) : (
    <button type="button" className="btn btn-primary" onClick={acknowledge}>
      Saya Sudah Membaca
    </button>
  );
}
