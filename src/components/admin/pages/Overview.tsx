import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  CalendarCheck2,
  CalendarClock,
  CheckCheck,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import { useBusinessSettings } from "../../../hooks/useBusinessSettings";
import { businessToday, dateKey, resolveTimeZone } from "../../../lib/businessTime";
import type { Appointment, Service } from "../../../lib/types";

interface Stat {
  label: string;
  value: number | string;
  hint?: string;
  icon: React.ReactNode;
  tone: "navy" | "sand" | "emerald";
}

export default function Overview() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { settings } = useBusinessSettings();

  useEffect(() => {
    (async () => {
      const [appts, svc] = await Promise.all([
        supabase
          .from("appointments")
          .select("*, services(*)")
          .order("appointment_date", { ascending: true })
          .order("start_time", { ascending: true }),
        supabase.from("services").select("*"),
      ]);
      if (appts.data) setAppointments(appts.data as Appointment[]);
      if (svc.data) setServices(svc.data as Service[]);
      setLoading(false);
    })();
  }, []);

  // "Today" is the business's day (device date only when the time zone setting is unusable).
  const timeZone = resolveTimeZone(settings);
  const todayKey = dateKey(timeZone ? businessToday(timeZone) : new Date());
  const upcoming = appointments.filter(
    (a) =>
      a.status !== "cancelled" &&
      a.status !== "completed" &&
      a.appointment_date >= todayKey
  );
  const pending = appointments.filter((a) => a.status === "pending").length;
  const completed = appointments.filter((a) => a.status === "completed").length;
  const activeServices = services.filter((s) => s.is_active).length;

  const stats: Stat[] = [
    {
      label: "Upcoming",
      value: upcoming.length,
      hint: "Future confirmed & pending",
      icon: <CalendarClock className="h-4 w-4" />,
      tone: "navy",
    },
    {
      label: "Pending",
      value: pending,
      hint: "Awaiting confirmation",
      icon: <CalendarCheck2 className="h-4 w-4" />,
      tone: "sand",
    },
    {
      label: "Completed",
      value: completed,
      hint: "All-time consultations",
      icon: <CheckCheck className="h-4 w-4" />,
      tone: "emerald",
    },
    {
      label: "Active services",
      value: activeServices,
      hint: `${services.length} total`,
      icon: <Sparkles className="h-4 w-4" />,
      tone: "navy",
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Overview"
        description="A quick read on your appointments, services, and upcoming schedule."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s) => (
          <div key={s.label} className="card p-6 lift">
            <div className="flex items-start justify-between">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  s.tone === "navy"
                    ? "bg-navy-900 text-white"
                    : s.tone === "sand"
                    ? "bg-sand-100 text-sand-700"
                    : "bg-emerald2-500 text-white"
                }`}
              >
                {s.icon}
              </span>
            </div>
            <p className="font-display text-4xl text-ink-950 mt-5">
              {loading ? "—" : s.value}
            </p>
            <p className="text-sm font-medium text-ink-800 mt-1">{s.label}</p>
            {s.hint && <p className="text-xs text-ink-500 mt-1">{s.hint}</p>}
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="px-6 py-5 border-b border-ink-100 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl">Upcoming appointments</h2>
              <p className="text-sm text-ink-500 mt-0.5">
                Confirmed and pending consultations
              </p>
            </div>
            <Link
              to="/admin/appointments"
              className="btn-ghost text-ink-700"
            >
              View all
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="p-10 text-center text-ink-500">
              No upcoming appointments yet.
            </div>
          ) : (
            <ul className="divide-y divide-ink-100">
              {upcoming.slice(0, 6).map((a) => (
                <li key={a.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl bg-sand-50 text-ink-800 ring-1 ring-sand-200 shrink-0">
                    <span className="text-[10px] uppercase tracking-wider text-ink-500">
                      {format(parseISO(a.appointment_date), "MMM")}
                    </span>
                    <span className="text-lg font-display leading-none">
                      {format(parseISO(a.appointment_date), "d")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink-900 truncate">
                      {a.full_name}
                    </p>
                    <p className="text-xs text-ink-500 truncate">
                      {a.services?.name || "Service"} · {a.start_time.slice(0, 5)}
                    </p>
                  </div>
                  <span
                    className={`chip ${
                      a.status === "confirmed"
                        ? "bg-emerald2-500/10 text-emerald2-600 ring-emerald2-500/20"
                        : "bg-sand-100 text-sand-700 ring-sand-200"
                    }`}
                  >
                    {a.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-display text-xl">Service mix</h2>
          <p className="text-sm text-ink-500 mt-0.5">Bookings by service</p>

          {services.length === 0 ? (
            <p className="text-sm text-ink-500 mt-6">No services yet.</p>
          ) : (
            <ul className="mt-6 space-y-4">
              {services.slice(0, 6).map((s) => {
                const count = appointments.filter(
                  (a) => a.service_id === s.id
                ).length;
                const total = appointments.length || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <li key={s.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink-800 truncate pr-2">{s.name}</span>
                      <span className="text-ink-500">{count}</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-ink-100 overflow-hidden">
                      <div
                        className="h-full bg-navy-900"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
