import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  Home,
  LayoutDashboard,
  LogOut,
  Settings as SettingsIcon,
  ShieldOff,
  Sparkles,
  X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";

const items = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/appointments", label: "Appointments", icon: ClipboardList },
  { to: "/admin/services", label: "Services", icon: Sparkles },
  { to: "/admin/hours", label: "Business Hours", icon: CalendarDays },
  { to: "/admin/blocked", label: "Blocked Dates", icon: ShieldOff },
  { to: "/admin/settings", label: "Business Settings", icon: SettingsIcon },
];

interface SidebarProps {
  user: User | null;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  user,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
    <aside
      className={`w-72 shrink-0 border-r border-ink-100 bg-white flex flex-col h-screen sticky top-0 max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:transition-transform max-lg:duration-300 ${
        mobileOpen ? "" : "max-lg:-translate-x-full"
      }`}
    >
      <div className="px-6 py-6 border-b border-ink-100">
        <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white shadow-elevated">
            <Home className="h-4 w-4" />
          </span>
          <div className="leading-none">
            <p className="font-display text-lg text-ink-950 tracking-tight">
              Agent Portal
            </p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-ink-500">
              Dashboard
            </p>
          </div>
        </div>
          <button
            type="button"
            className="rounded-xl p-2 text-ink-600 hover:bg-ink-50 lg:hidden"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive
                  ? "bg-navy-900 text-white shadow-soft"
                  : "text-ink-700 hover:bg-ink-50"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-white" : "text-ink-500 group-hover:text-ink-700"
                  }`}
                />
                <span className="flex-1">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-ink-100 p-4">
        <div className="rounded-2xl bg-sand-50 ring-1 ring-sand-100 p-4">
          <p className="text-[11px] uppercase tracking-wider text-ink-500">
            Signed in
          </p>
          <p className="text-sm font-medium text-ink-900 truncate mt-1">
            {user?.email}
          </p>
          <button
            onClick={onSignOut}
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-ink-700 hover:text-ink-900"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
