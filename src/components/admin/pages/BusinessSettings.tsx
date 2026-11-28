import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import type { BusinessSettings } from "../../../lib/types";

interface FormState {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  time_zone: string;
}

const EMPTY: FormState = {
  business_name: "",
  business_email: "",
  business_phone: "",
  business_address: "",
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
  time_zone: "",
};

export default function BusinessSettingsPage() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (data) {
        const s = data as BusinessSettings;
        setSettingsId(s.id);
        setForm({
          business_name: s.business_name || "",
          business_email: s.business_email || "",
          business_phone: s.business_phone || "",
          business_address: s.business_address || "",
          slot_interval_minutes: s.slot_interval_minutes ?? 30,
          booking_notice_hours: s.booking_notice_hours ?? 24,
          time_zone: s.time_zone || "",
        });
      }
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        business_name: form.business_name.trim() || null,
        business_email: form.business_email.trim() || null,
        business_phone: form.business_phone.trim() || null,
        business_address: form.business_address.trim() || null,
        slot_interval_minutes: Number(form.slot_interval_minutes),
        booking_notice_hours: Number(form.booking_notice_hours),
        time_zone: form.time_zone.trim() || "America/New_York",
      };
      if (settingsId) {
        await supabase
          .from("business_settings")
          .update(payload)
          .eq("id", settingsId);
      } else {
        const { data } = await supabase
          .from("business_settings")
          .insert(payload)
          .select()
          .single();
        if (data) setSettingsId((data as BusinessSettings).id);
      }
      setSavedAt(Date.now());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Business Settings"
        description="Business identity and booking behavior. These details appear across the public site and shape availability."
        actions={
          <button onClick={save} disabled={saving || loading} className="btn-primary">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            Save changes
          </button>
        }
      />

      {loading ? (
        <div className="p-10 text-center text-ink-500 card">
          <Loader2 className="h-5 w-5 animate-spin inline" /> Loading…
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-6 lg:col-span-2">
            <h2 className="font-display text-xl">Identity</h2>
            <p className="text-sm text-ink-500 mt-0.5">
              Shown across the public website, booking confirmations, and footer.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Business Name</label>
                <input
                  className="input mt-2"
                  value={form.business_name}
                  onChange={(e) =>
                    setForm({ ...form, business_name: e.target.value })
                  }
                  placeholder="Marin & Locke"
                />
              </div>
              <div>
                <label className="label">Business Email</label>
                <input
                  type="email"
                  className="input mt-2"
                  value={form.business_email}
                  onChange={(e) =>
                    setForm({ ...form, business_email: e.target.value })
                  }
                  placeholder="hello@marinlocke.com"
                />
              </div>
              <div>
                <label className="label">Business Phone</label>
                <input
                  type="tel"
                  className="input mt-2"
                  value={form.business_phone}
                  onChange={(e) =>
                    setForm({ ...form, business_phone: e.target.value })
                  }
                  placeholder="(415) 555-0142"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Business Address</label>
                <input
                  className="input mt-2"
                  value={form.business_address}
                  onChange={(e) =>
                    setForm({ ...form, business_address: e.target.value })
                  }
                  placeholder="118 Hill Street, Suite 4, Bayside"
                />
              </div>
            </div>
          </div>

          <div className="card p-6 lg:col-span-1 h-fit">
            <h2 className="font-display text-xl">Booking Behavior</h2>
            <p className="text-sm text-ink-500 mt-0.5">
              Controls slot spacing and how far ahead clients must book.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="label">Slot Interval (minutes)</label>
                <input
                  type="number"
                  min={5}
                  step={5}
                  className="input mt-2"
                  value={form.slot_interval_minutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slot_interval_minutes: Number(e.target.value),
                    })
                  }
                />
                <p className="text-xs text-ink-500 mt-1">
                  Time between bookable starts (e.g., 15, 30, 60).
                </p>
              </div>
              <div>
                <label className="label">Booking Notice (hours)</label>
                <input
                  type="number"
                  min={0}
                  className="input mt-2"
                  value={form.booking_notice_hours}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      booking_notice_hours: Number(e.target.value),
                    })
                  }
                />
                <p className="text-xs text-ink-500 mt-1">
                  Minimum advance notice before a client can book.
                </p>
              </div>
              <div>
                <label className="label">Time Zone</label>
                <input
                  className="input mt-2"
                  value={form.time_zone}
                  onChange={(e) => setForm({ ...form, time_zone: e.target.value })}
                  placeholder="America/New_York"
                />
                <p className="text-xs text-ink-500 mt-1">
                  IANA time zone, e.g. America/New_York
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {savedAt && (
        <p className="mt-4 text-sm text-emerald2-600">
          ✓ Saved at {new Date(savedAt).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
