import {
  addMinutes,
  format,
  isBefore,
  parse,
  startOfDay,
} from "date-fns";
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "./types";
import { businessNow } from "./businessTime";

const TIME_FORMAT = "HH:mm:ss";
const TIME_FORMAT_SHORT = "HH:mm";

function parseTimeOnDate(date: Date, timeString: string): Date {
  const cleaned = timeString.length >= 8 ? timeString : `${timeString}:00`;
  const tryLong = parse(cleaned, TIME_FORMAT, date);
  if (!isNaN(tryLong.getTime())) return tryLong;
  return parse(timeString, TIME_FORMAT_SHORT, date);
}

export function toDateString(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function toTimeString(date: Date): string {
  return format(date, "HH:mm:ss");
}

export function formatSlotLabel(date: Date): string {
  return format(date, "h:mm a");
}

export interface SlotInputs {
  selectedDate: Date;
  service: Service;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: BookedSlot[];
  settings: BusinessSettings | null;
  timeZone: string;
}

export function generateAvailableSlots({
  selectedDate,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  timeZone,
}: SlotInputs): TimeSlot[] {
  if (!service) return [];
  const dayStart = startOfDay(selectedDate);
  const dateString = toDateString(dayStart);

  // Blocked date?
  const isBlocked = blockedDates.some(
    (b) => b.blocked_date === dateString
  );
  if (isBlocked) return [];

  const weekday = dayStart.getDay();
  const hours = businessHours.find((h) => h.weekday === weekday);
  if (!hours || !hours.is_open || !hours.start_time || !hours.end_time) {
    return [];
  }

  const openTime = parseTimeOnDate(dayStart, hours.start_time);
  const closeTime = parseTimeOnDate(dayStart, hours.end_time);

  const interval = Math.max(5, settings?.slot_interval_minutes ?? 30);
  const noticeHours = Math.max(0, settings?.booking_notice_hours ?? 0);
  const earliestAllowed = addMinutes(businessNow(timeZone), noticeHours * 60);

  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateString
  );

  const slots: TimeSlot[] = [];
  let cursor = openTime;

  while (true) {
    const slotEnd = addMinutes(cursor, service.duration_minutes);
    if (slotEnd > closeTime) break;
    if (isBefore(cursor, earliestAllowed)) {
      cursor = addMinutes(cursor, interval);
      continue;
    }

    const overlaps = dayAppointments.some((appt) => {
      const apptStart = parseTimeOnDate(dayStart, appt.start_time);
      const apptEnd = parseTimeOnDate(dayStart, appt.end_time);
      return cursor < apptEnd && slotEnd > apptStart;
    });

    if (!overlaps) {
      slots.push({
        start: new Date(cursor),
        end: new Date(slotEnd),
        label: formatSlotLabel(cursor),
      });
    }

    cursor = addMinutes(cursor, interval);
  }

  return slots;
}

export function weekdayLabel(weekday: number): string {
  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][weekday];
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
