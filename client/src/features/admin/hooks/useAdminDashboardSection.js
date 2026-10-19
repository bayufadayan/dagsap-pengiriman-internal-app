import { useEffect, useState } from "react";

// Tiap bagian dashboard memiliki request sendiri agar kegagalan satu bagian
// tidak menghalangi bagian lain. Hasil request lama diabaikan saat filter berubah.
export default function useAdminDashboardSection(getData, params, refreshKey) {
  const [retryKey, setRetryKey] = useState(0);
  const [request, setRequest] = useState(null);

  const isPending = !request ||
    request.getData !== getData ||
    request.params !== params ||
    request.refreshKey !== refreshKey ||
    request.retryKey !== retryKey;

  useEffect(() => {
    const controller = new AbortController();

    getData(params, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;

        setRequest({ getData, params, refreshKey, retryKey, data: result, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setRequest({ getData, params, refreshKey, retryKey, data: null, error });
      });

    return () => controller.abort();
  }, [getData, params, refreshKey, retryKey]);

  function refetch() {
    setRetryKey((value) => value + 1);
  }

  return {
    data: isPending ? null : request.data,
    error: isPending ? null : request.error,
    isPending,
    refetch,
  };
}
