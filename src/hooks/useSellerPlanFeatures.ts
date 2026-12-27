import { useEffect, useState } from "react";
import {
  getSellerPlanFeatures,
  type SellerPlanFeatures,
} from "../api/businesses.api";

interface UseSellerPlanFeaturesResult {
  features: SellerPlanFeatures | null;
  loading: boolean;
  error: unknown;
  reload: () => void;
}

/**
 * Shared hook for seller pages that gate PRO features. Fetches the plan
 * feature matrix for the selected business (if any) and tracks loading.
 */
export function useSellerPlanFeatures(businessId: string): UseSellerPlanFeaturesResult {
  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!businessId) {
      setFeatures(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getSellerPlanFeatures(businessId)
      .then((result) => {
        if (active) setFeatures(result);
      })
      .catch((caught) => {
        if (active) {
          setError(caught);
          setFeatures(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [businessId, reloadKey]);

  return {
    features,
    loading,
    error,
    reload: () => setReloadKey((key) => key + 1),
  };
}
