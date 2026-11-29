import { useEffect, useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import {
  formatCurrency,
  formatDuration,
  generateAvailableSlots,
  toDateString,
  toTimeString,
} from "../../lib/availability";
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "../../lib/types";
import { getServiceImage, IMAGES } from "../../data/serviceImages";
import BookingSuccess from "./BookingSuccess";
import { businessToday, DEFAULT_TIME_ZONE, resolveTimeZone } from "../../lib/businessTime";

interface BookingProps {
  services: Service[];
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  settings: BusinessSettings | null;
  loadError?: "setup" | "failed" | null;
  onRetryLoad?: () => void;
}

const STEP_LABELS = ["Service", "Date & Time", "Your details", "Confirm"];

const SETUP_TITLE = "Online booking isn't set up yet.";
const SETUP_SQL = "Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.";
const UPDATE_TITLE = "Online booking needs a database update.";
const UPDATE_SQL =
  "Site owner: this database was set up with an earlier version of the guide. Don't run the Full Setup SQL again — it can't update existing tables. See \"Database setup is out of date\" in the project README.";
const SETUP_TIME_ZONE = "Site owner: choose your business time zone in the dashboard Settings.";
const LOAD_FAILED = "We couldn't load the available times. Please try again.";

interface BookingNotice {
  title: string;
  detail?: string;
  retry?: boolean;
}

export default function Booking({
  services,
  businessHours,
  blockedDates,
  settings,
  loadError,
  onRetryLoad,
}: BookingProps) {
  // The business's time zone (null: the settings row has a missing or invalid time_zone).
  const timeZone = resolveTimeZone(settings);
  const [step, setStep] = useState(0);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() =>
    startOfMonth(businessToday(timeZone ?? DEFAULT_TIME_ZONE))
  );
  const [appointments, setAppointments] = useState<BookedSlot[]>([]);
  const [slotsVersion, setSlotsVersion] = useState(0);
  const [slotsError, setSlotsError] = useState<"missing" | "failed" | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    service: Service;
    date: Date;
    start: Date;
    end: Date;
    fullName: string;
    email: string;
    phone: string;
    notes?: string;
  } | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const activeServices = useMemo(
    () => services.filter((s) => s.is_active),
    [services]
  );
  const selectedService =
    activeServices.find((s) => s.id === selectedServiceId) || null;

  // Pre-select listener from service cards
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id) {
        setSelectedServiceId(id);
        setStep(1);
        setTimeout(() => {
          const el = document.getElementById("booking");
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      }
    };
    window.addEventListener("preselect-service", handler);
    return () => window.removeEventListener("preselect-service", handler);
  }, []);

  // The calendar starts on the business's current month once its time zone is known.
  useEffect(() => {
    if (timeZone) setCalendarMonth(startOfMonth(businessToday(timeZone)));
  }, [timeZone]);

  // Load busy times (get_booked_slots: no personal data) for the visible range.
  useEffect(() => {
    if (!selectedService) return;
    if (!isSupabaseConfigured) {
      setAppointments([]);
      setSlotsError(null);
      setLoadingSlots(false);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    setSlotsError(null);
    (async () => {
      try {
        const rangeStart = startOfMonth(calendarMonth);
        const rangeEnd = endOfMonth(addMonths(calendarMonth, 1));
        const { data, error: err } = await supabase.rpc("get_booked_slots", {
          p_from: toDateString(rangeStart),
          p_to: toDateString(rangeEnd),
        });
        if (err) {
          // Never "all times free": a missing function means older SQL, anything else is a retry.
          if (!cancelled) {
            setAppointments([]);
            setSelectedSlot(null);
            setSlotsError(err.code === "PGRST202" || err.code === "42883" ? "missing" : "failed");
          }
        } else if (!cancelled) {
          setAppointments((data || []) as BookedSlot[]);
        }
      } catch {
        if (!cancelled) {
          setAppointments([]);
          setSelectedSlot(null);
          setSlotsError("failed");
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [calendarMonth, selectedService, slotsVersion]);

  // Shown instead of the time slots when booking cannot work yet (no time slots in that state).
  const notice: BookingNotice | null =
    timeZone === null
      ? settings?.time_zone === undefined
        ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
        : { title: SETUP_TITLE, detail: SETUP_TIME_ZONE }
      : slotsError === "missing"
      ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
      : slotsError === "failed"
      ? { title: LOAD_FAILED, retry: true }
      : null;

  const slotsForSelectedDate: TimeSlot[] = useMemo(() => {
    if (!selectedService || !selectedDate || !timeZone || slotsError) return [];
    return generateAvailableSlots({
      selectedDate,
      service: selectedService,
      businessHours,
      blockedDates,
      appointments,
      settings,
      timeZone,
    });
  }, [selectedService, selectedDate, businessHours, blockedDates, appointments, settings, timeZone, slotsError]);

  const validateDetails = () => {
    if (!fullName.trim()) return "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email.";
    if (phone.replace(/\D/g, "").length < 7) return "Please enter a valid phone number.";
    return null;
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;
    const v = validateDetails();
    if (v) {
      setError(v);
      return;
    }
    setError(null);

    if (!isSupabaseConfigured) {
      setError(
        "This is a demo preview — Supabase isn't connected, so we can't save real appointments yet. Add your Supabase URL and anon key in .env to enable booking."
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        service_id: selectedService.id,
        appointment_date: toDateString(selectedDate),
        start_time: toTimeString(selectedSlot.start),
        end_time: toTimeString(selectedSlot.end),
        status: "pending",
        notes: notes.trim() || null,
      };
      const { error: insertError } = await supabase
        .from("appointments")
        .insert(payload);
      if (insertError) {
        if (insertError.code === "23P01") {
          // Someone else just took this time: refresh busy times, back to time selection, keep the form.
          setSelectedSlot(null);
          setSlotsVersion((v) => v + 1);
          setStep(1);
          setError(insertError.message || "That time was just booked. Please choose another time.");
          return;
        }
        setError(insertError.message || "We couldn't submit your request. Please try again.");
        return;
      }
      setSuccess({
        service: selectedService,
        date: selectedDate,
        start: selectedSlot.start,
        end: selectedSlot.end,
        fullName: payload.full_name,
        email: payload.email,
        phone: payload.phone,
        notes: payload.notes || undefined,
      });
    } catch (e: unknown) {
      setError(
        e instanceof Error
          ? `We couldn't submit your request. ${e.message}`
          : "We couldn't submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetFlow = () => {
    setSuccess(null);
    setStep(0);
    setSelectedServiceId("");
    setSelectedDate(null);
    setSelectedSlot(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setNotes("");
    setError(null);
  };

  return (
    <section id="booking" className="py-24 lg:py-32 relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-sand-50 to-white" />

      <div className="container-x">
        <div className="max-w-2xl">
          <span className="eyebrow">Book Your Consultation</span>
          <h2 className="h-display mt-3 text-4xl sm:text-5xl">
            Reserve your real estate appointment.
          </h2>
          <p className="mt-4 text-ink-600 text-lg">
            Pick a service, choose a time that fits your schedule, and we'll confirm by email.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            {loadError === "setup" ? (
              <div className="card p-10 text-center">
                <p className="font-medium text-ink-800">{SETUP_TITLE}</p>
                <p className="text-sm text-ink-600 mt-1">{SETUP_SQL}</p>
              </div>
            ) : loadError ? (
              <div className="card p-10 text-center">
                <p className="font-medium text-ink-800">{LOAD_FAILED}</p>
                <button className="btn-secondary mt-5" onClick={onRetryLoad}>
                  Try again
                </button>
              </div>
            ) : success ? (
              <BookingSuccess {...success} onClose={resetFlow} />
            ) : (
              <div className="card overflow-hidden">
                <Stepper step={step} />
                <div className="p-6 sm:p-10">
                  {step === 0 && (
                    <StepService
                      services={activeServices}
                      selectedServiceId={selectedServiceId}
                      onSelect={(id) => {
                        setSelectedServiceId(id);
                        setSelectedSlot(null);
                      }}
                    />
                  )}
                  {step === 1 && selectedService && (
                    <StepDateTime
                      service={selectedService}
                      month={calendarMonth}
                      setMonth={setCalendarMonth}
                      blockedDates={blockedDates}
                      businessHours={businessHours}
                      selectedDate={selectedDate}
                      onSelectDate={(d) => {
                        setSelectedDate(d);
                        setSelectedSlot(null);
                      }}
                      slots={slotsForSelectedDate}
                      selectedSlot={selectedSlot}
                      onSelectSlot={setSelectedSlot}
                      loadingSlots={loadingSlots}
                      today={businessToday(timeZone ?? DEFAULT_TIME_ZONE)}
                      notice={notice}
                      onRetry={() => setSlotsVersion((v) => v + 1)}
                    />
                  )}
                  {step === 2 && (
                    <StepDetails
                      fullName={fullName}
                      email={email}
                      phone={phone}
                      notes={notes}
                      setFullName={setFullName}
                      setEmail={setEmail}
                      setPhone={setPhone}
                      setNotes={setNotes}
                    />
                  )}
                  {step === 3 && selectedService && selectedDate && selectedSlot && (
                    <StepReview
                      service={selectedService}
                      date={selectedDate}
                      slot={selectedSlot}
                      fullName={fullName}
                      email={email}
                      phone={phone}
                      notes={notes}
                    />
                  )}

                  {error && (
                    <div role="alert" className="mt-6 flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">
                      <AlertCircle className="h-4 w-4 mt-0.5" />
                      <p>{error}</p>
                    </div>
                  )}

                  <div className="mt-10 flex items-center justify-between gap-3">
                    <button
                      className="btn-ghost"
                      disabled={step === 0}
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>

                    {step < 3 ? (
                      <button
                        className="btn-primary"
                        disabled={
                          (step === 0 && !selectedService) ||
                          (step === 1 && (!selectedDate || !selectedSlot)) ||
                          (step === 2 && !!validateDetails())
                        }
                        onClick={() => {
                          setError(null);
                          setStep((s) => Math.min(3, s + 1));
                        }}
                      >
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        className="btn-primary"
                        disabled={submitting}
                        onClick={handleSubmit}
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="h-4 w-4" />
                        )}
                        Request Appointment
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right summary panel */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-5">
              <div className="relative card overflow-hidden">
                <img
                  src={IMAGES.bookingAccent}
                  alt="Premium home interior"
                  className="h-44 w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent h-44" />
                <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
                  <span className="chip bg-white/95 text-ink-800">Your Booking</span>
                </div>
                <div className="p-6">
                  <SummaryItem
                    label="Service"
                    value={selectedService ? selectedService.name : "Not selected"}
                  />
                  <SummaryItem
                    label="Duration"
                    value={
                      selectedService
                        ? formatDuration(selectedService.duration_minutes)
                        : "—"
                    }
                  />
                  <SummaryItem
                    label="Date"
                    value={selectedDate ? format(selectedDate, "EEE, MMM d") : "—"}
                  />
                  <SummaryItem
                    label="Time"
                    value={
                      selectedSlot
                        ? `${format(selectedSlot.start, "h:mm a")} – ${format(
                            selectedSlot.end,
                            "h:mm a"
                          )}`
                        : "—"
                    }
                  />
                  <div className="mt-5 pt-5 border-t border-ink-100 flex items-center justify-between">
                    <span className="text-sm text-ink-500">Total</span>
                    <span className="font-display text-2xl text-ink-950">
                      {selectedService
                        ? formatCurrency(selectedService.price)
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-5 ring-1 ring-ink-100 shadow-soft">
                <p className="text-sm text-ink-700 leading-relaxed">
                  Need to reach us before booking? Our team typically replies the same day.
                  Confirmations are sent by email.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <div className="px-6 sm:px-10 pt-8 pb-4 border-b border-ink-100 bg-gradient-to-b from-white to-sand-50/50">
      <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
        {STEP_LABELS.map((label, i) => {
          const isDone = i < step;
          const isActive = i === step;
          return (
            <div key={label} className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition ${
                  isDone
                    ? "bg-emerald2-500 text-white"
                    : isActive
                    ? "bg-navy-900 text-white"
                    : "bg-ink-100 text-ink-500"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={`text-sm transition ${
                  isActive ? "text-ink-900 font-medium" : "text-ink-500"
                }`}
              >
                {label}
              </span>
              {i < STEP_LABELS.length - 1 && (
                <span className="hidden sm:block h-px w-8 bg-ink-200" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-sm text-ink-500">{label}</span>
      <span className="text-sm font-medium text-ink-900 text-right max-w-[60%] truncate">
        {value}
      </span>
    </div>
  );
}

function StepService({
  services,
  selectedServiceId,
  onSelect,
}: {
  services: Service[];
  selectedServiceId: string;
  onSelect: (id: string) => void;
}) {
  if (services.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-ink-600">
          No services are available right now. Please check back soon.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-display text-2xl">Choose a service</h3>
      <p className="text-ink-600 mt-1">
        Each appointment is private and tailored to your goals.
      </p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {services.map((service) => {
          const img = getServiceImage(service.name);
          const active = service.id === selectedServiceId;
          return (
            <button
              key={service.id}
              onClick={() => onSelect(service.id)}
              className={`group text-left rounded-2xl ring-1 transition overflow-hidden ${
                active
                  ? "ring-2 ring-navy-900 shadow-elevated"
                  : "ring-ink-100 hover:ring-ink-200 hover:shadow-soft"
              }`}
            >
              <div className="flex gap-4">
                <div className="relative h-24 w-28 shrink-0 overflow-hidden">
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1 py-3 pr-4 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-ink-900 leading-tight">
                      {service.name}
                    </p>
                    <div
                      className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition ${
                        active
                          ? "bg-navy-900 border-navy-900 text-white"
                          : "border-ink-300 text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </div>
                  </div>
                  <p className="text-xs text-ink-500 mt-1 line-clamp-2">
                    {service.description}
                  </p>
                  <div className="mt-auto pt-2 flex items-center gap-3 text-xs text-ink-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(service.duration_minutes)}
                    </span>
                    <span className="font-medium text-ink-900">
                      {formatCurrency(service.price)}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StepDateTime({
  service,
  month,
  setMonth,
  blockedDates,
  businessHours,
  selectedDate,
  onSelectDate,
  slots,
  selectedSlot,
  onSelectSlot,
  loadingSlots,
  today,
  notice,
  onRetry,
}: {
  service: Service;
  month: Date;
  setMonth: (d: Date) => void;
  blockedDates: BlockedDate[];
  businessHours: BusinessHour[];
  selectedDate: Date | null;
  onSelectDate: (d: Date) => void;
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (s: TimeSlot) => void;
  loadingSlots: boolean;
  today: Date;
  notice: BookingNotice | null;
  onRetry: () => void;
}) {
  const monthStart = startOfMonth(month);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const blockedSet = new Set(blockedDates.map((b) => b.blocked_date));
  const openDays = new Set(
    businessHours.filter((h) => h.is_open).map((h) => h.weekday)
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl">Select a date</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMonth(addMonths(month, -1))}
              className="h-9 w-9 rounded-full hover:bg-ink-100 flex items-center justify-center"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium text-ink-800 min-w-[120px] text-center">
              {format(month, "MMMM yyyy")}
            </span>
            <button
              onClick={() => setMonth(addMonths(month, 1))}
              className="h-9 w-9 rounded-full hover:bg-ink-100 flex items-center justify-center"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-7 text-center text-[11px] uppercase tracking-wider text-ink-400">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const inMonth = isSameMonth(day, month);
            const isPast = day < today;
            const isBlocked = blockedSet.has(toDateString(day));
            const dayOpen = openDays.has(day.getDay());
            const disabled = !inMonth || isPast || isBlocked || !dayOpen;
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isToday = isSameDay(day, today);

            return (
              <button
                key={day.toISOString()}
                disabled={disabled}
                onClick={() => onSelectDate(day)}
                className={`aspect-square rounded-xl text-sm flex flex-col items-center justify-center relative transition ${
                  isSelected
                    ? "bg-navy-900 text-white shadow-elevated"
                    : disabled
                    ? "text-ink-300 cursor-not-allowed"
                    : "text-ink-800 hover:bg-sand-100"
                } ${!inMonth ? "opacity-30" : ""}`}
              >
                <span>{format(day, "d")}</span>
                {isToday && !isSelected && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-navy-700" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl">Available times</h3>
          <span className="text-xs text-ink-500 inline-flex items-center gap-1.5">
            <CalendarIcon className="h-3 w-3" />
            {selectedDate ? format(selectedDate, "EEE, MMM d") : "Pick a date"}
          </span>
        </div>

        <div className="mt-5">
          {notice ? (
            <div className="rounded-2xl bg-sand-50 p-8 text-center text-ink-600 ring-1 ring-sand-200">
              <p className="font-medium text-ink-800">{notice.title}</p>
              {notice.detail && <p className="text-sm mt-1">{notice.detail}</p>}
              {notice.retry && (
                <button className="btn-secondary mt-4" onClick={onRetry}>
                  Try again
                </button>
              )}
            </div>
          ) : !selectedDate ? (
            <div className="rounded-2xl border border-dashed border-ink-200 p-10 text-center text-ink-500 bg-sand-50/40">
              <CalendarIcon className="h-6 w-6 mx-auto mb-2 text-ink-400" />
              <p className="text-sm">Select a date to see available times.</p>
            </div>
          ) : loadingSlots ? (
            <div className="grid grid-cols-3 gap-2">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="h-11 rounded-xl bg-ink-100/60 animate-pulse"
                />
              ))}
            </div>
          ) : slots.length === 0 ? (
            <div className="rounded-2xl bg-sand-50 p-8 text-center text-ink-600 ring-1 ring-sand-200">
              <p className="font-medium text-ink-800">No availability on this date.</p>
              <p className="text-sm mt-1">
                Try another date — our calendar updates in real time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {slots.map((slot) => {
                const active =
                  selectedSlot && slot.start.getTime() === selectedSlot.start.getTime();
                return (
                  <button
                    key={slot.start.toISOString()}
                    onClick={() => onSelectSlot(slot)}
                    className={`h-11 rounded-xl text-sm font-medium transition ring-1 ${
                      active
                        ? "bg-navy-900 text-white ring-navy-900 shadow-elevated"
                        : "bg-white text-ink-800 ring-ink-200 hover:ring-ink-300 hover:bg-sand-50"
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          )}

          {selectedDate && slots.length > 0 && (
            <p className="text-xs text-ink-500 mt-4">
              All times are local. Each appointment is {formatDuration(service.duration_minutes)}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function StepDetails({
  fullName,
  email,
  phone,
  notes,
  setFullName,
  setEmail,
  setPhone,
  setNotes,
}: {
  fullName: string;
  email: string;
  phone: string;
  notes: string;
  setFullName: (s: string) => void;
  setEmail: (s: string) => void;
  setPhone: (s: string) => void;
  setNotes: (s: string) => void;
}) {
  return (
    <div>
      <h3 className="font-display text-2xl">Your details</h3>
      <p className="text-ink-600 mt-1">
        We'll use these to confirm your appointment and send the calendar invite.
      </p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="booking-name" className="label">Full name</label>
          <input
            id="booking-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jamie Chen"
            className="input mt-2"
          />
        </div>
        <div>
          <label htmlFor="booking-email" className="label">Email</label>
          <input
            id="booking-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="input mt-2"
          />
        </div>
        <div>
          <label htmlFor="booking-phone" className="label">Phone</label>
          <input
            id="booking-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(555) 123-4567"
            className="input mt-2"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="booking-notes" className="label">Notes (optional)</label>
          <textarea
            id="booking-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What are you hoping to talk through? Neighborhoods, timeline, budget, etc."
            className="input mt-2 resize-none"
          />
        </div>
      </div>
    </div>
  );
}

function StepReview({
  service,
  date,
  slot,
  fullName,
  email,
  phone,
  notes,
}: {
  service: Service;
  date: Date;
  slot: TimeSlot;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
}) {
  return (
    <div>
      <h3 className="font-display text-2xl">Review and confirm</h3>
      <p className="text-ink-600 mt-1">
        We'll email a confirmation as soon as the appointment is reviewed.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
        <ReviewRow label="Service" value={`${service.name} · ${formatCurrency(service.price)}`} />
        <ReviewRow label="Duration" value={formatDuration(service.duration_minutes)} />
        <ReviewRow label="Date" value={format(date, "EEEE, MMMM d, yyyy")} />
        <ReviewRow
          label="Time"
          value={`${format(slot.start, "h:mm a")} – ${format(slot.end, "h:mm a")}`}
        />
        <ReviewRow label="Name" value={fullName} />
        <ReviewRow label="Email" value={email} />
        <ReviewRow label="Phone" value={phone} />
        {notes && <ReviewRow label="Notes" value={notes} fullWidth />}
      </div>
    </div>
  );
}

function ReviewRow({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value: string;
  fullWidth?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl bg-sand-50/60 ring-1 ring-sand-100 p-4 ${
        fullWidth ? "md:col-span-2" : ""
      }`}
    >
      <p className="text-[11px] uppercase tracking-wider text-ink-500">{label}</p>
      <p className="text-ink-900 mt-1 [overflow-wrap:anywhere]">{value}</p>
    </div>
  );
}
