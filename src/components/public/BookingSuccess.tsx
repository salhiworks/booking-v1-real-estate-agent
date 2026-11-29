import { Calendar, CheckCircle2, Clock, User, Mail, Phone, Home } from "lucide-react";
import { format } from "date-fns";
import { formatCurrency } from "../../lib/availability";
import type { Service } from "../../lib/types";

interface BookingSuccessProps {
  service: Service;
  date: Date;
  start: Date;
  end: Date;
  fullName: string;
  email: string;
  phone: string;
  notes?: string;
  onClose: () => void;
}

export default function BookingSuccess({
  service,
  date,
  start,
  end,
  fullName,
  email,
  phone,
  notes,
  onClose,
}: BookingSuccessProps) {
  return (
    <div className="card p-8 lg:p-12 animate-fade-up">
      <div role="status" className="flex flex-col items-center text-center">
        <div className="relative">
          <span className="absolute inset-0 bg-emerald2-500/15 rounded-full blur-xl" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald2-500 text-white shadow-elevated">
            <CheckCircle2 className="h-8 w-8" />
          </span>
        </div>
        <h2 className="h-display text-4xl mt-6">Your consultation is requested.</h2>
        <p className="text-ink-600 mt-3 max-w-md">
          Thank you, {fullName.split(" ")[0]}. We've received your appointment request and will
          confirm shortly by email.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
        <SummaryRow
          icon={<Home className="h-4 w-4" />}
          label="Service"
          value={`${service.name} · ${formatCurrency(service.price)}`}
        />
        <SummaryRow
          icon={<Calendar className="h-4 w-4" />}
          label="Date"
          value={format(date, "EEEE, MMMM d, yyyy")}
        />
        <SummaryRow
          icon={<Clock className="h-4 w-4" />}
          label="Time"
          value={`${format(start, "h:mm a")} – ${format(end, "h:mm a")}`}
        />
        <SummaryRow icon={<User className="h-4 w-4" />} label="Name" value={fullName} />
        <SummaryRow icon={<Mail className="h-4 w-4" />} label="Email" value={email} />
        <SummaryRow icon={<Phone className="h-4 w-4" />} label="Phone" value={phone} />
        {notes && (
          <div className="md:col-span-2 rounded-2xl bg-sand-50 p-5 ring-1 ring-sand-200">
            <p className="text-xs uppercase tracking-wider text-ink-500">Notes</p>
            <p className="mt-1 text-ink-800">{notes}</p>
          </div>
        )}
      </div>

      <div className="mt-10 flex flex-col sm:flex-row justify-center gap-3">
        <button onClick={onClose} className="btn-primary">
          Book Another Appointment
        </button>
        <a href="#top" className="btn-secondary">
          Return to Home
        </a>
      </div>

      <p className="text-xs text-ink-500 text-center mt-6">
        A calendar invite will follow once your appointment is confirmed by the agent.
      </p>
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-white ring-1 ring-ink-100 p-5 flex items-start gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-50 text-ink-700 shrink-0">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-ink-500">{label}</p>
        <p className="text-ink-900 font-medium mt-0.5 [overflow-wrap:anywhere]">{value}</p>
      </div>
    </div>
  );
}
