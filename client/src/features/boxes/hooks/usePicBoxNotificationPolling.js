import { useCallback, useEffect } from "react";

import useAuthStore from "@/stores/authStore";
import { getPicBoxNotificationCounts } from "../api/picBoxNotificationApi";
import usePicBoxNotificationStore, {
  EMPTY_PIC_BOX_NOTIFICATION,
  getPicBoxNotificationContextKey,
  getPicBoxNotificationLocationId,
} from "../stores/picBoxNotificationStore";

const REFRESH_INTERVAL_MS = 60_000;

export default function usePicBoxNotificationPolling() {
  const user = useAuthStore((state) => state.user);
  const contextKey = getPicBoxNotificationContextKey(user);
  const locationId = getPicBoxNotificationLocationId(user);
  const notification = usePicBoxNotificationStore(
    (state) => state.contexts[contextKey] || EMPTY_PIC_BOX_NOTIFICATION,
  );
  const updateCounts = usePicBoxNotificationStore((state) => state.updateCounts);

  const refreshNotifications = useCallback(async () => {
    if (!contextKey || !locationId) return;

    try {
      const counts = await getPicBoxNotificationCounts(locationId);
      updateCounts(contextKey, counts);
    } catch {
      // Notifikasi bersifat pelengkap, jadi kegagalan polling tidak mengganggu halaman utama.
    }
  }, [contextKey, locationId, updateCounts]);

  useEffect(() => {
    if (!contextKey) return undefined;

    refreshNotifications();
    const intervalId = window.setInterval(refreshNotifications, REFRESH_INTERVAL_MS);

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") refreshNotifications();
    }

    window.addEventListener("focus", refreshNotifications);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshNotifications);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [contextKey, refreshNotifications]);

  return {
    hasNewData: notification.unread.location || notification.unread.incoming,
    counts: notification.counts,
    refreshNotifications,
  };
}
