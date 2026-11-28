export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";

export interface Service {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  services?: Service | null;
}

export interface BusinessHour {
  id: string;
  weekday: number; // 0 = Sunday ... 6 = Saturday
  is_open: boolean;
  start_time: string | null;
  end_time: string | null;
}

export interface BlockedDate {
  id: string;
  blocked_date: string;
  reason: string | null;
  created_at: string;
}

// Busy time returned by get_booked_slots (pending and confirmed bookings only).
export type BookedSlot = Pick<Appointment, "appointment_date" | "start_time" | "end_time">;

export interface BusinessSettings {
  id: string;
  business_name: string | null;
  business_email: string | null;
  business_phone: string | null;
  business_address: string | null;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  time_zone?: string;
  created_at: string;
}

export interface TimeSlot {
  start: Date;
  end: Date;
  label: string;
}
