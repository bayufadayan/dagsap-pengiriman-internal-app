import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getOperationalHistory } from "../api/historyApi";
import { readHistoryQuery } from "../helper/historyHelper";

export default function useHistory(kind, allowExecutive = false) {
  const [search, setSearch] = useSearchParams();
  const enabled = !(kind === "trips" && allowExecutive && search.get("type") === "executive");
  const [result, setResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const query = readHistoryQuery(search, kind);
  const queryString = JSON.stringify(query);
  const key = `${kind}:${queryString}:${retryCount}`;

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const data = await getOperationalHistory(kind, JSON.parse(queryString), {
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setResult({ key, data });
      } catch (error) {
        if (!controller.signal.aborted) {
          const forbidden = error.response?.status === 403;
          setResult({
            key,
            error: forbidden
              ? "Akun Anda tidak memiliki akses ke riwayat ini."
              : "Riwayat tidak dapat dimuat. Periksa koneksi lalu coba lagi.",
          });
        }
      }
    }, 400);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, kind, queryString, key]);

  function updateQuery(changes, resetPages = false, replace = false) {
    setSearch(
      (current) => {
        const next = new URLSearchParams(current);
        if (resetPages) {
          for (const name of kind === "boxes" ? ["outgoing_page", "incoming_page"] : ["page"])
            next.set(name, "1");
        }
        for (const [name, value] of Object.entries(changes)) {
          if (value === "" || value == null) next.delete(name);
          else next.set(name, String(value));
        }
        return next;
      },
      { replace },
    );
  }

  return {
    search,
    query,
    updateQuery,
    data: result?.key === key ? result.data : null,
    error: result?.key === key ? result.error : "",
    isLoading: enabled && result?.key !== key,
    retry: () => setRetryCount((value) => value + 1),
  };
}
