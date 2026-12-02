"use client";

import { useCallback, useEffect, useState } from "react";
import { api, getErrorMessage } from "../services/api";

// Loads data from the API and exposes loading, error and reload.
// "data" is the full response body, for example { success, data, pagination }.
export function useFetch<T>(
  path: string | null,
  params?: Record<string, unknown>,
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // A string key, so that a new params object with the same values does not reload the page
  const paramsKey = JSON.stringify(params ?? {});

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get(path, { params: JSON.parse(paramsKey) })
      .then((res) => {
        if (!cancelled) setData(res.data as T);
      })
      .catch((err) => {
        if (!cancelled)
          setError(getErrorMessage(err, "Could not load the data."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [path, paramsKey, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  return { data, loading, error, reload };
}
