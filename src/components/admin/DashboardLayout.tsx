import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import type { User } from "@supabase/supabase-js";

interface DashboardLayoutProps {
  user: User | null;
  onSignOut: () => void;
}

export default function DashboardLayout({ user, onSignOut }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-sand-50/40">
      <div className="flex">
        <Sidebar user={user} onSignOut={onSignOut} />
        <main className="flex-1 min-h-screen">
          <div className="px-8 py-10 max-w-[1500px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
