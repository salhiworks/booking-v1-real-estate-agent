import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { BusinessSettings } from "../lib/types";

export function useBusinessSettings() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase
          .from("business_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        if (active) setSettings((data as BusinessSettings) ?? null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { settings, loading };
}
