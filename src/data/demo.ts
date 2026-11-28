import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
} from "../lib/types";

// Used when Supabase is not configured so the UI is fully explorable.

export const DEMO_BUSINESS_SETTINGS: BusinessSettings = {
  id: "demo-settings",
  business_name: "Marin & Locke",
  business_email: "hello@marinlocke.com",
  business_phone: "(415) 555-0142",
  business_address: "118 Hill Street, Suite 4, Bayside",
  slot_interval_minutes: 30,
  booking_notice_hours: 12,
  time_zone: "America/New_York",
  created_at: new Date().toISOString(),
};

export const DEMO_SERVICES: Service[] = [
  {
    id: "demo-buyer",
    name: "Buyer Consultation",
    description:
      "A private session to outline budget, target neighborhoods, financing partners, and a realistic search timeline.",
    duration_minutes: 60,
    price: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-seller",
    name: "Seller Consultation",
    description:
      "Listing strategy, pricing analysis, prep recommendations, and a clear plan to bring your home to market.",
    duration_minutes: 60,
    price: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-viewing",
    name: "Property Viewing Appointment",
    description:
      "A scheduled walk-through of a listing with one of our licensed agents, including market context.",
    duration_minutes: 45,
    price: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-valuation",
    name: "Home Valuation Consultation",
    description:
      "A thorough review of your property's value with comparable sales and current market positioning.",
    duration_minutes: 75,
    price: 250,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-investment",
    name: "Investment Property Consultation",
    description:
      "Portfolio strategy for investors — cap rates, neighborhood data, and acquisition planning.",
    duration_minutes: 90,
    price: 350,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-virtual",
    name: "Virtual Real Estate Consultation",
    description:
      "Live video consultation for out-of-town buyers and sellers. Same depth, no commute.",
    duration_minutes: 45,
    price: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_BUSINESS_HOURS: BusinessHour[] = [
  { id: "d0", weekday: 0, is_open: false, start_time: null, end_time: null },
  { id: "d1", weekday: 1, is_open: true, start_time: "09:00:00", end_time: "18:00:00" },
  { id: "d2", weekday: 2, is_open: true, start_time: "09:00:00", end_time: "18:00:00" },
  { id: "d3", weekday: 3, is_open: true, start_time: "09:00:00", end_time: "18:00:00" },
  { id: "d4", weekday: 4, is_open: true, start_time: "09:00:00", end_time: "18:00:00" },
  { id: "d5", weekday: 5, is_open: true, start_time: "09:00:00", end_time: "18:00:00" },
  { id: "d6", weekday: 6, is_open: true, start_time: "10:00:00", end_time: "16:00:00" },
];

export const DEMO_BLOCKED_DATES: BlockedDate[] = [];
