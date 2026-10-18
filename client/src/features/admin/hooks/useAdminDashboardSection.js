import { useEffect, useState } from "react";

// Fetch satu bagian dashboard secara mandiri agar kegagalan satu bagian
// tidak menghalangi bagian lain. Request lama dibatalkan saat filter berubah.
export default function useAdminDashboardSection(getData, params, refreshKey) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setIsPending(true);
    setError(null);

    getData(params, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsPending(false);
        }
      });

    return () => controller.abort();
  }, [getData, params, refreshKey, retryKey]);

  function refetch() {
    setRetryKey((value) => value + 1);
  }

  return { data, error, isPending, refetch };
}
