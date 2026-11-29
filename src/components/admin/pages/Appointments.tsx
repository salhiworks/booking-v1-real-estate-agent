import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Filter, Loader2, Mail, Phone, Search } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import type { Appointment, AppointmentStatus, Service } from "../../../lib/types";

const STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  pending: "bg-sand-100 text-sand-800 ring-sand-200",
  confirmed: "bg-navy-100 text-navy-800 ring-navy-200",
  completed: "bg-emerald2-500/10 text-emerald2-600 ring-emerald2-500/20",
  cancelled: "bg-red-50 text-red-700 ring-red-100",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>("all");
  const [query, setQuery] = useState("");

  const load = async () => {
    setLoading(true);
    const [appts, svc] = await Promise.all([
      supabase
        .from("appointments")
        .select("*, services(*)")
        .order("appointment_date", { ascending: false })
        .order("start_time", { ascending: false }),
      supabase.from("services").select("*"),
    ]);
    if (appts.data) setAppointments(appts.data as Appointment[]);
    if (svc.data) setServices(svc.data as Service[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    const { error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } else {
      alert(
        error.code === "23P01"
          ? "This time overlaps another booking."
          : error.message || "Could not update the status. Please try again."
      );
    }
    setUpdatingId(null);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.full_name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        (a.services?.name || "").toLowerCase().includes(q)
      );
    });
  }, [appointments, statusFilter, query]);

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Appointments"
        description="All appointment requests, ready for review, confirmation, or follow up."
      />

      <div className="card overflow-hidden">
        <div className="p-5 border-b border-ink-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              placeholder="Search by name, email, phone, or service"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-ink-500" />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | AppointmentStatus)
              }
              className="input py-2.5"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-ink-500">
              <Loader2 className="h-5 w-5 animate-spin inline" /> Loading…
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-ink-500">
              <p className="font-medium text-ink-800">No appointments here.</p>
              <p className="text-sm mt-1">
                Adjust the filter or check back once you have new requests.
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-sand-50/60 text-ink-500 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 text-left">Client</th>
                  <th className="px-5 py-3 text-left">Service</th>
                  <th className="px-5 py-3 text-left">Date & time</th>
                  <th className="px-5 py-3 text-left">Contact</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((a) => {
                  const service =
                    a.services ||
                    services.find((s) => s.id === a.service_id) ||
                    null;
                  return (
                    <tr key={a.id} className="hover:bg-sand-50/40">
                      <td className="px-5 py-4 align-top">
                        <p className="font-medium text-ink-900">{a.full_name}</p>
                        {a.notes && (
                          <p className="text-xs text-ink-500 mt-1 max-w-xs line-clamp-2">
                            {a.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 align-top">
                        <p className="text-ink-800">
                          {service?.name || "—"}
                        </p>
                        {service && (
                          <p className="text-xs text-ink-500 mt-0.5">
                            {service.duration_minutes} min · ${service.price}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 align-top">
                        <p className="text-ink-800">
                          {format(parseISO(a.appointment_date), "EEE, MMM d, yyyy")}
                        </p>
                        <p className="text-xs text-ink-500 mt-0.5">
                          {a.start_time.slice(0, 5)} – {a.end_time.slice(0, 5)}
                        </p>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <a
                          href={`mailto:${a.email}`}
                          className="flex items-center gap-1.5 text-ink-700 hover:text-ink-950"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span className="truncate max-w-[160px]">{a.email}</span>
                        </a>
                        <a
                          href={`tel:${a.phone}`}
                          className="flex items-center gap-1.5 text-ink-600 hover:text-ink-900 mt-1"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          {a.phone}
                        </a>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <span
                          className={`chip ${STATUS_STYLES[a.status]}`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-top text-right">
                        <select
                          aria-label={`Status for ${a.full_name}`}
                          disabled={updatingId === a.id}
                          value={a.status}
                          onChange={(e) =>
                            updateStatus(a.id, e.target.value as AppointmentStatus)
                          }
                          className="input py-2 text-sm w-40 inline-block"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
