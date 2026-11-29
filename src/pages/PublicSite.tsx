import { useEffect, useState } from "react";
import Navbar from "../components/public/Navbar";
import Hero from "../components/public/Hero";
import Services from "../components/public/Services";
import About from "../components/public/About";
import Booking from "../components/public/Booking";
import Footer from "../components/public/Footer";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
} from "../lib/types";
import {
  DEMO_BLOCKED_DATES,
  DEMO_BUSINESS_HOURS,
  DEMO_BUSINESS_SETTINGS,
  DEMO_SERVICES,
} from "../data/demo";

const DEFAULT_BRAND = "Marin & Locke";

export default function PublicSite() {
  const [services, setServices] = useState<Service[]>(
    isSupabaseConfigured ? [] : DEMO_SERVICES
  );
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>(
    isSupabaseConfigured ? [] : DEMO_BUSINESS_HOURS
  );
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(
    isSupabaseConfigured ? [] : DEMO_BLOCKED_DATES
  );
  const [settings, setSettings] = useState<BusinessSettings | null>(
    isSupabaseConfigured ? null : DEMO_BUSINESS_SETTINGS
  );
  const [loadingServices, setLoadingServices] = useState(isSupabaseConfigured);
  // "setup": a table is missing (a new, empty Supabase project); "failed": anything else.
  const [loadError, setLoadError] = useState<"setup" | "failed" | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;
    setLoadError(null);
    (async () => {
      try {
        const [svc, bh, bd, bs] = await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: true }),
          supabase
            .from("business_hours")
            .select("*")
            .order("weekday", { ascending: true }),
          supabase.from("blocked_dates").select("*"),
          supabase
            .from("business_settings")
            .select("*")
            .limit(1)
            .maybeSingle(),
        ]);
        if (!alive) return;
        const errors = [svc.error, bh.error, bd.error, bs.error];
        if (import.meta.env.PROD && errors.some(Boolean)) {
          // Production never falls back to demo data: show the setup message or "try again".
          setLoadError(
            errors.some((e) => e?.code === "PGRST205" || e?.code === "42P01") ? "setup" : "failed"
          );
          return;
        }
        if (svc.data && svc.data.length > 0) {
          setServices(svc.data as Service[]);
        } else {
          setServices([]);
        }
        if (bh.data && bh.data.length > 0) {
          setBusinessHours(bh.data as BusinessHour[]);
        } else {
          // Development only: fall back so the booking calendar still shows something usable
          setBusinessHours(import.meta.env.DEV ? DEMO_BUSINESS_HOURS : []);
        }
        if (bd.data) setBlockedDates(bd.data as BlockedDate[]);
        if (bs.data) setSettings(bs.data as BusinessSettings);
      } catch {
        // Network/config issue — keep demo defaults so UI doesn't break
        if (!alive) return;
        if (import.meta.env.PROD) {
          setLoadError("failed");
          return;
        }
        setServices((prev) => (prev.length === 0 ? DEMO_SERVICES : prev));
        setBusinessHours((prev) => (prev.length === 0 ? DEMO_BUSINESS_HOURS : prev));
        setSettings((prev) => prev ?? DEMO_BUSINESS_SETTINGS);
      } finally {
        if (alive) setLoadingServices(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const brand = settings?.business_name || DEFAULT_BRAND;

  return (
    <div className="min-h-screen">
      <Navbar brand={brand} />
      <main>
        <Hero />
        <Services services={services} loading={loadingServices} />
        <About />
        <Booking
          services={services}
          businessHours={businessHours}
          blockedDates={blockedDates}
          settings={settings}
          loadError={loadError}
          onRetryLoad={() => setReloadKey((k) => k + 1)}
        />
      </main>
      <Footer settings={settings} brand={brand} />
    </div>
  );
}
