import { useCallback, useEffect, useState } from "react";
import { getMyBusinesses, type Business } from "../api/businesses.api";
import { getApiErrorMessage } from "../shared/lib/api-error";

interface UseBusinessesResult {
  businesses: Business[];
  /** Active businesses only — the ones a seller can operate. */
  activeBusinesses: Business[];
  selectedBusinessId: string;
  selectBusiness: (businessId: string) => void;
  loading: boolean;
  error: string;
  reload: () => void;
}

/**
 * Shared data hook for seller pages that need "my businesses" + a selected
 * business id (persisted per session). Replaces the per-page copies.
 */
export function useBusinesses(options?: {
  activeOnly?: boolean;
  autoSelectFirst?: boolean;
}): UseBusinessesResult {
  const activeOnly = options?.activeOnly ?? true;
  const autoSelectFirst = options?.autoSelectFirst ?? true;

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getMyBusinesses()
      .then((items) => {
        if (!active) return;
        const filtered = activeOnly
          ? items.filter((item) => item.status?.toLowerCase() === "active")
          : items;
        setBusinesses(filtered);
        setSelectedBusinessId((current) => {
          if (current && filtered.some((item) => item.id === current)) return current;
          return autoSelectFirst ? filtered[0]?.id ?? "" : "";
        });
        setError("");
      })
      .catch((caught) => {
        if (active) setError(getApiErrorMessage(caught, "Mağaza bilgileri yüklenemedi."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeOnly, autoSelectFirst, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return {
    businesses,
    activeBusinesses: businesses,
    selectedBusinessId,
    selectBusiness: setSelectedBusinessId,
    loading,
    error,
    reload,
  };
}
