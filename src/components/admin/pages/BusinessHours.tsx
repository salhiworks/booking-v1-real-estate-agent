import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import type { BusinessHour } from "../../../lib/types";
import { weekdayLabel } from "../../../lib/availability";

const DEFAULT_WEEK: Array<{
  weekday: number;
  is_open: boolean;
  start_time: string;
  end_time: string;
}> = [
  { weekday: 0, is_open: false, start_time: "10:00", end_time: "16:00" },
  { weekday: 1, is_open: true, start_time: "09:00", end_time: "18:00" },
  { weekday: 2, is_open: true, start_time: "09:00", end_time: "18:00" },
  { weekday: 3, is_open: true, start_time: "09:00", end_time: "18:00" },
  { weekday: 4, is_open: true, start_time: "09:00", end_time: "18:00" },
  { weekday: 5, is_open: true, start_time: "09:00", end_time: "18:00" },
  { weekday: 6, is_open: true, start_time: "10:00", end_time: "16:00" },
];

function timeToInput(t: string | null): string {
  if (!t) return "09:00";
  return t.length >= 5 ? t.slice(0, 5) : t;
}

export default function BusinessHoursPage() {
  const [rows, setRows] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("business_hours")
      .select("*")
      .order("weekday", { ascending: true });
    if (data && data.length === 7) {
      setRows(data as BusinessHour[]);
    } else {
      // seed defaults locally for editing — admin clicks Save to persist
      const existing = (data || []) as BusinessHour[];
      const merged = DEFAULT_WEEK.map((def) => {
        const found = existing.find((h) => h.weekday === def.weekday);
        return (
          found || {
            id: `temp-${def.weekday}`,
            weekday: def.weekday,
            is_open: def.is_open,
            start_time: def.start_time,
            end_time: def.end_time,
          }
        );
      });
      setRows(merged);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const update = (weekday: number, patch: Partial<BusinessHour>) => {
    setRows((prev) =>
      prev.map((r) => (r.weekday === weekday ? { ...r, ...patch } : r))
    );
  };

  const save = async () => {
    setSaving(true);
    try {
      for (const r of rows) {
        const payload = {
          weekday: r.weekday,
          is_open: r.is_open,
          start_time: r.is_open ? `${timeToInput(r.start_time)}:00` : null,
          end_time: r.is_open ? `${timeToInput(r.end_time)}:00` : null,
        };
        if (r.id.startsWith("temp-")) {
          const { data } = await supabase
            .from("business_hours")
            .insert(payload)
            .select()
            .single();
          if (data) {
            setRows((prev) =>
              prev.map((p) =>
                p.weekday === r.weekday ? (data as BusinessHour) : p
              )
            );
          }
        } else {
          await supabase
            .from("business_hours")
            .update(payload)
            .eq("id", r.id);
        }
      }
      setSavedAt(Date.now());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Availability"
        title="Business Hours"
        description="Set the days and times you accept consultations. Booking availability updates automatically."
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

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-ink-500">
            <Loader2 className="h-5 w-5 animate-spin inline" /> Loading…
          </div>
        ) : (
          <ul className="divide-y divide-ink-100">
            {rows.map((r) => (
              <li
                key={r.weekday}
                className="px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-32">
                  <p className="font-medium text-ink-900">
                    {weekdayLabel(r.weekday)}
                  </p>
                </div>

                <label className="inline-flex items-center gap-3 cursor-pointer w-40">
                  <span className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      aria-label={`Open on ${weekdayLabel(r.weekday)}`}
                      className="sr-only peer"
                      checked={r.is_open}
                      onChange={(e) =>
                        update(r.weekday, { is_open: e.target.checked })
                      }
                    />
                    <span className="w-10 h-6 bg-ink-200 peer-checked:bg-navy-900 rounded-full transition" />
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                        r.is_open ? "translate-x-4" : ""
                      }`}
                    />
                  </span>
                  <span className="text-sm text-ink-700">
                    {r.is_open ? "Open" : "Closed"}
                  </span>
                </label>

                <div className="flex flex-1 items-center gap-3">
                  <input
                    type="time"
                    aria-label={`${weekdayLabel(r.weekday)} opening time`}
                    disabled={!r.is_open}
                    value={timeToInput(r.start_time)}
                    onChange={(e) =>
                      update(r.weekday, { start_time: e.target.value })
                    }
                    className="input max-w-[160px] disabled:opacity-50"
                  />
                  <span className="text-ink-400">—</span>
                  <input
                    type="time"
                    aria-label={`${weekdayLabel(r.weekday)} closing time`}
                    disabled={!r.is_open}
                    value={timeToInput(r.end_time)}
                    onChange={(e) =>
                      update(r.weekday, { end_time: e.target.value })
                    }
                    className="input max-w-[160px] disabled:opacity-50"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {savedAt && (
        <p className="mt-4 text-sm text-emerald2-600">
          ✓ Saved at {new Date(savedAt).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
