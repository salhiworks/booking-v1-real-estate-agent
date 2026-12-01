import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Home, Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import type { User } from "@supabase/supabase-js";

interface DashboardLayoutProps {
  user: User | null;
  onSignOut: () => void;
}

export default function DashboardLayout({ user, onSignOut }: DashboardLayoutProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-sand-50/40">
      {/* Top bar (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy-900 text-white shadow-elevated">
            <Home className="h-4 w-4" />
          </span>
          <p className="font-display text-base text-ink-950 tracking-tight">
            Agent Portal
          </p>
        </div>
        <button
          type="button"
          className="rounded-xl border border-ink-100 bg-white p-2.5 text-ink-700 hover:bg-ink-50"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>
      <div className="flex">
        <Sidebar
          user={user}
          onSignOut={onSignOut}
          mobileOpen={open}
          onCloseMobile={() => setOpen(false)}
        />
        <main className="flex-1 min-h-screen min-w-0">
          <div className="px-4 py-6 sm:px-8 lg:py-10 max-w-[1500px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
