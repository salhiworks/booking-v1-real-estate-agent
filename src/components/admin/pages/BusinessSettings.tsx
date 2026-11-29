import { useEffect, useId, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import { DEFAULT_TIME_ZONE, timeZoneOptions } from "../../../lib/businessTime";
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

const TZ_REMINDER_KEY = "bookingV1:tzReminderDismissed";

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === "1";
  } catch {
    return false;
  }
}

const EMPTY: FormState = {
  business_name: "",
  business_email: "",
  business_phone: "",
  business_address: "",
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
  time_zone: DEFAULT_TIME_ZONE,
};

export default function BusinessSettingsPage() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  // The time zone stored in the settings row (the reminder follows the saved value, not the select).
  const [savedTimeZone, setSavedTimeZone] = useState<string>(DEFAULT_TIME_ZONE);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed);
  const fieldId = useId();

  const dismissTzReminder = () => {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, "1");
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  };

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
          time_zone: s.time_zone || DEFAULT_TIME_ZONE,
        });
        setSavedTimeZone(s.time_zone || DEFAULT_TIME_ZONE);
      }
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const payload = {
        business_name: form.business_name.trim() || null,
        business_email: form.business_email.trim() || null,
        business_phone: form.business_phone.trim() || null,
        business_address: form.business_address.trim() || null,
        slot_interval_minutes: Number(form.slot_interval_minutes),
        booking_notice_hours: Number(form.booking_notice_hours),
        time_zone: form.time_zone,
      };
      if (settingsId) {
        const { error } = await supabase
          .from("business_settings")
          .update(payload)
          .eq("id", settingsId);
        if (error) {
          setSaveError(error.message);
          return;
        }
      } else {
        const { data, error } = await supabase
          .from("business_settings")
          .insert(payload)
          .select()
          .single();
        if (error) {
          setSaveError(error.message);
          return;
        }
        if (data) setSettingsId((data as BusinessSettings).id);
      }
      setSavedTimeZone(payload.time_zone);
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
                <label htmlFor={`${fieldId}-name`} className="label">Business Name</label>
                <input
                  id={`${fieldId}-name`}
                  className="input mt-2"
                  value={form.business_name}
                  onChange={(e) =>
                    setForm({ ...form, business_name: e.target.value })
                  }
                  placeholder="Marin & Locke"
                />
              </div>
              <div>
                <label htmlFor={`${fieldId}-email`} className="label">Business Email</label>
                <input
                  id={`${fieldId}-email`}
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
                <label htmlFor={`${fieldId}-phone`} className="label">Business Phone</label>
                <input
                  id={`${fieldId}-phone`}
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
                <label htmlFor={`${fieldId}-address`} className="label">Business Address</label>
                <input
                  id={`${fieldId}-address`}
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
                <label htmlFor={`${fieldId}-interval`} className="label">Slot Interval (minutes)</label>
                <input
                  id={`${fieldId}-interval`}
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
                <label htmlFor={`${fieldId}-notice`} className="label">Booking Notice (hours)</label>
                <input
                  id={`${fieldId}-notice`}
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
                <label htmlFor={`${fieldId}-timezone`} className="label">Time Zone</label>
                <select
                  id={`${fieldId}-timezone`}
                  className="input mt-2"
                  value={form.time_zone}
                  onChange={(e) => setForm({ ...form, time_zone: e.target.value })}
                >
                  {timeZoneOptions(form.time_zone).map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-ink-500 mt-1">
                  Bookings, availability and booking notice use this time zone.
                </p>
                {savedTimeZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                  <p className="text-xs text-ink-500 mt-1">
                    Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}.
                    Choose yours so available times and booking notice are right.{" "}
                    <button
                      type="button"
                      onClick={dismissTzReminder}
                      className="font-medium text-ink-800 underline underline-offset-2 hover:text-ink-950"
                    >
                      It's correct
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {saveError && (
        <p role="alert" className="mt-4 text-sm text-red-600">{saveError}</p>
      )}

      <div role="status">
        {savedAt && !saveError && (
          <p className="mt-4 text-sm text-emerald2-600">
            ✓ Saved at {new Date(savedAt).toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  );
}
