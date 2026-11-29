import { useEffect, useId, useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarOff, Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import type { BlockedDate } from "../../../lib/types";

export default function BlockedDatesPage() {
  const [rows, setRows] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const fieldId = useId();

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("blocked_dates")
      .select("*")
      .order("blocked_date", { ascending: true });
    if (data) setRows(data as BlockedDate[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!date) return;
    setAdding(true);
    const { data, error } = await supabase
      .from("blocked_dates")
      .insert({ blocked_date: date, reason: reason.trim() || null })
      .select()
      .single();
    if (!error && data) {
      setRows((prev) => [...prev, data as BlockedDate].sort((a, b) =>
        a.blocked_date.localeCompare(b.blocked_date)
      ));
      setDate("");
      setReason("");
    }
    setAdding(false);
  };

  const remove = async (id: string) => {
    setRemovingId(id);
    const { error } = await supabase.from("blocked_dates").delete().eq("id", id);
    if (!error) {
      setRows((prev) => prev.filter((r) => r.id !== id));
    }
    setRemovingId(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Availability"
        title="Blocked Dates"
        description="Block specific dates so clients can't book them. Useful for holidays, travel, or personal time."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-1 h-fit">
          <h2 className="font-display text-xl">Block a date</h2>
          <p className="text-sm text-ink-500 mt-1">
            Add a date and an optional note so the team knows why it's blocked.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor={`${fieldId}-date`} className="label">Date</label>
              <input
                id={`${fieldId}-date`}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input mt-2"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-reason`} className="label">Reason (optional)</label>
              <input
                id={`${fieldId}-reason`}
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Out of office"
                className="input mt-2"
              />
            </div>
            <button
              onClick={add}
              disabled={!date || adding}
              className="btn-primary w-full"
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Block date
            </button>
          </div>
        </div>

        <div className="card overflow-hidden lg:col-span-2">
          <div className="px-6 py-5 border-b border-ink-100">
            <h2 className="font-display text-xl">Blocked dates</h2>
            <p className="text-sm text-ink-500 mt-0.5">
              {rows.length} {rows.length === 1 ? "date" : "dates"} currently blocked
            </p>
          </div>
          {loading ? (
            <div className="p-10 text-center text-ink-500">
              <Loader2 className="h-5 w-5 animate-spin inline" /> Loading…
            </div>
          ) : rows.length === 0 ? (
            <div className="p-12 text-center text-ink-500">
              <CalendarOff className="h-6 w-6 mx-auto text-ink-400" />
              <p className="font-medium text-ink-800 mt-3">No blocked dates</p>
              <p className="text-sm mt-1">
                Your calendar is fully open — clients can book any working day.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-ink-100">
              {rows.map((r) => (
                <li key={r.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl bg-sand-50 text-ink-800 ring-1 ring-sand-200 shrink-0">
                    <span className="text-[10px] uppercase tracking-wider text-ink-500">
                      {format(parseISO(r.blocked_date), "MMM")}
                    </span>
                    <span className="text-lg font-display leading-none">
                      {format(parseISO(r.blocked_date), "d")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink-900">
                      {format(parseISO(r.blocked_date), "EEEE, MMM d, yyyy")}
                    </p>
                    <p className="text-sm text-ink-500 truncate">
                      {r.reason || "—"}
                    </p>
                  </div>
                  <button
                    onClick={() => remove(r.id)}
                    disabled={removingId === r.id}
                    className="btn-secondary py-2 px-3 text-xs text-red-700 hover:text-red-800"
                  >
                    {removingId === r.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
