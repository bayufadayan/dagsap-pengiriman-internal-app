import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import useCreateShipmentModal from "@/components/shared/create-shipment-modal/context/useCreateShipmentModal";
import useToast from "@/components/ui/toast/useToast";
import { useAuth } from "@/features/auth/context/AuthContext";
import { setAccessToken } from "@/lib/api/client";

import { getLatestUpdate } from "../api/updatesApi";
import { isUpdateRead, markUpdateRead } from "../helper/updateReadStorage";
import AnnouncementDialog from "./AnnouncementDialog";

export default function GlobalAnnouncement() {
  const { user, setUser } = useAuth();
  const { isCreateShipmentModalOpen } = useCreateShipmentModal();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [latest, setLatest] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const update = await getLatestUpdate({ signal: controller.signal });
        if (!controller.signal.aborted && update && !isUpdateRead(user.id, update.id))
          setLatest(update);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) {
          setAccessToken(null);
          setUser(null);
          return;
        }
        showToast({
          message:
            "Pengumuman terbaru belum dapat dimuat. Anda tetap dapat membuka menu Pembaruan SPID.",
          variant: "warning",
        });
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [user.id, setUser, showToast]);
  useEffect(() => {
    function handleRead() {
      if (latest && isUpdateRead(user.id, latest.id)) setDismissed(true);
    }
    window.addEventListener("storage", handleRead);
    window.addEventListener("spid:update-read", handleRead);
    return () => {
      window.removeEventListener("storage", handleRead);
      window.removeEventListener("spid:update-read", handleRead);
    };
  }, [latest, user.id]);
  function acknowledge() {
    const persisted = markUpdateRead(user.id, latest.id);
    setDismissed(true);
    if (!persisted)
      showToast({
        message: "Ditandai pada sesi ini. Penyimpanan browser tidak tersedia.",
        variant: "warning",
      });
  }
  if (!latest || dismissed) return null;
  return (
    <AnnouncementDialog
      update={latest}
      show={!isCreateShipmentModalOpen}
      onHide={() => setDismissed(true)}
      onRead={acknowledge}
      onDetail={() => {
        setDismissed(true);
        navigate(`/updates/${latest.id}`);
      }}
    />
  );
}
