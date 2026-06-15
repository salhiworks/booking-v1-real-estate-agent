import { useEffect, useRef, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type { Session, User } from "@supabase/supabase-js";

export type AdminStatus = "loading" | "signed-out" | "unauthorized" | "admin";

export function useAdminAuth() {
  const [status, setStatus] = useState<AdminStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const mounted = useRef(true);

  const verifyAdmin = async (session: Session | null) => {
    if (!session) {
      if (mounted.current) {
        setUser(null);
        setStatus("signed-out");
      }
      return;
    }
    try {
      const { data: userData } = await supabase.auth.getUser();
      const authedUser = userData.user;
      if (!authedUser) {
        if (mounted.current) {
          setUser(null);
          setStatus("signed-out");
        }
        return;
      }
      if (mounted.current) setUser(authedUser);

      const { data: adminRow, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", authedUser.id)
        .maybeSingle();

      if (!mounted.current) return;
      if (error) {
        // Don't sign out on transient query errors — keep the session and surface as unauthorized state only after success.
        setStatus("unauthorized");
        return;
      }
      setStatus(adminRow ? "admin" : "unauthorized");
    } catch {
      if (mounted.current) setStatus("unauthorized");
    }
  };

  useEffect(() => {
    mounted.current = true;

    if (!isSupabaseConfigured) {
      // Stay on the login screen; banner explains the setup. No network calls.
      setStatus("signed-out");
      return () => {
        mounted.current = false;
      };
    }

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        await verifyAdmin(data.session);
      } finally {
        // verifyAdmin already updates status; ensure we never stay on loading.
        if (mounted.current && status === "loading") {
          // safety net
          setStatus((s) => (s === "loading" ? "signed-out" : s));
        }
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      if (!mounted.current) return;
      setStatus("loading");
      verifyAdmin(session);
    });

    return () => {
      mounted.current = false;
      sub?.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setStatus("signed-out");
  };

  return { status, user, signOut };
}
