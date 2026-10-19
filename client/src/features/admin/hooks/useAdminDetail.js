import { useEffect, useState } from "react";

// Respons dari ID atau percobaan sebelumnya tidak dipakai setelah parameter berubah.
export default function useAdminDetail(getData, id, retry, errorMessage) {
  const [response, setResponse] = useState(null);
  const current = response?.id === id && response?.retry === retry ? response : null;

  useEffect(() => {
    const controller = new AbortController();

    getData(id, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setResponse({ id, retry, data, error: "" });
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setResponse({
            id,
            retry,
            data: null,
            error: requestError.response?.data?.message ?? errorMessage,
          });
        }
      });

    return () => controller.abort();
  }, [getData, id, retry, errorMessage]);

  return { data: current?.data ?? null, loading: !current, error: current?.error ?? "" };
}
