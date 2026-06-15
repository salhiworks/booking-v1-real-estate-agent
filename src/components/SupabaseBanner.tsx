import { useEffect, useState } from "react";
import {
  ChevronDown,
  Database,
  X,
} from "lucide-react";
import { isSupabaseConfigured } from "../lib/supabase";

const DISMISS_KEY = "ml.supabase-banner.dismissed";

export default function SupabaseBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  if (isSupabaseConfigured || dismissed) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[80] w-[min(420px,calc(100vw-2.5rem))] animate-fade-up">
      <div className="card overflow-hidden ring-1 ring-ink-100">
        {/* Top stripe */}
        <div className="h-1 bg-gradient-to-r from-navy-900 via-sand-400 to-navy-900" />

        <div className="p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white shadow-soft">
              <Database className="h-4 w-4" />
            </span>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-ink-500">
                    Demo Mode
                  </p>
                  <p className="font-display text-[17px] text-ink-950 mt-0.5 leading-tight">
                    Supabase isn't connected yet
                  </p>
                </div>
                <button
                  onClick={dismiss}
                  aria-label="Dismiss"
                  className="h-7 w-7 -mt-1 -mr-1 inline-flex items-center justify-center rounded-full text-ink-400 hover:text-ink-700 hover:bg-ink-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-2 text-[13px] text-ink-600 leading-relaxed">
                You're viewing the site with sample data. Add your Supabase URL
                and anon key to enable real services, bookings, business hours,
                and admin access.
              </p>

              <button
                onClick={() => setOpen((s) => !s)}
                className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-navy-900 hover:text-navy-700"
              >
                {open ? "Hide" : "Show"} setup steps
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>

              {open && (
                <div className="mt-4 rounded-xl bg-sand-50 ring-1 ring-sand-100 p-4 animate-fade-in">
                  <ol className="space-y-3 text-[12.5px] text-ink-800">
                    <li className="flex gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white text-[10px] font-semibold">
                        1
                      </span>
                      <span>
                        Open <code className="rounded bg-white px-1 py-0.5 text-[11px] ring-1 ring-ink-100">.env</code> in the project root.
                      </span>
                    </li>
                    <li className="flex gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white text-[10px] font-semibold">
                        2
                      </span>
                      <span>Add your Supabase values:</span>
                    </li>
                  </ol>
                  <pre className="mt-3 rounded-lg bg-ink-950 text-ink-100 p-3 text-[11.5px] leading-relaxed overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
                  </pre>
                  <p className="mt-3 text-[12px] text-ink-600">
                    Restart the dev server (<code className="rounded bg-white px-1 py-0.5 text-[11px] ring-1 ring-ink-100">npm run dev</code>) so Vite picks up the new values. Find both in{" "}
                    <span className="font-medium text-ink-800">Project Settings → API</span>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
