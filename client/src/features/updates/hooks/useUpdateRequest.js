import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/context/AuthContext";
import { setAccessToken } from "@/lib/api/client";

import { getUpdateError } from "../helper/updatesHelper";

export default function useUpdateRequest(
  loadData,
  argument,
  revision = 0,
  delay = 0,
  enabled = true,
) {
  const { user, setUser } = useAuth();
  const [response, setResponse] = useState(null);
  const argumentKey = JSON.stringify(argument);
  const key = `${user?.id}:${loadData.name}:${argumentKey}:${revision}`;
  const current = response?.key === key ? response : null;

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const data = await loadData(JSON.parse(argumentKey), { signal: controller.signal });
        if (!controller.signal.aborted) setResponse({ key, data });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) {
          setAccessToken(null);
          setUser(null);
          return;
        }
        setResponse({ key, error: getUpdateError(error), status: error.response?.status });
      }
    }, delay);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadData, argumentKey, key, delay, enabled, setUser]);

  return {
    data: current?.data,
    error: current?.error,
    status: current?.status,
    isLoading: enabled && !current,
  };
}
