import { Loader2 } from "lucide-react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "../components/admin/Login";
import DashboardLayout from "../components/admin/DashboardLayout";
import Unauthorized from "../components/admin/Unauthorized";
import Overview from "../components/admin/pages/Overview";
import AppointmentsPage from "../components/admin/pages/Appointments";
import ServicesPage from "../components/admin/pages/Services";
import BusinessHoursPage from "../components/admin/pages/BusinessHours";
import BlockedDatesPage from "../components/admin/pages/BlockedDates";
import BusinessSettingsPage from "../components/admin/pages/BusinessSettings";
import { useAdminAuth } from "../hooks/useAdminAuth";

export default function Admin() {
  const { status, user, signOut } = useAdminAuth();

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-grad">
        <div className="flex items-center gap-3 text-ink-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Verifying access…</span>
        </div>
      </div>
    );
  }

  if (status === "signed-out") {
    return <Login />;
  }

  if (status === "unauthorized") {
    return <Unauthorized email={user?.email} onSignOut={signOut} />;
  }

  return (
    <Routes>
      <Route element={<DashboardLayout user={user} onSignOut={signOut} />}>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="hours" element={<BusinessHoursPage />} />
        <Route path="blocked" element={<BlockedDatesPage />} />
        <Route path="settings" element={<BusinessSettingsPage />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  );
}
