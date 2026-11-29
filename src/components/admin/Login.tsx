import { useState } from "react";
import { AlertCircle, Home, Loader2 } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError(
        "Supabase isn't connected yet. Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env, then restart the dev server to enable agent login."
      );
      return;
    }

    setLoading(true);
    try {
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInErr) {
        setError("Sign in failed. Please check your email and password.");
      }
    } catch {
      setError("Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-6 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-stone-grad" />
      <div className="absolute inset-0 -z-10 bg-hero-grain" />

      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-elevated">
            <Home className="h-4 w-4" />
          </span>
          <div className="leading-none">
            <p className="font-display text-xl text-ink-950 tracking-tight">
              Agent Portal
            </p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-ink-500">
              Real Estate Advisory
            </p>
          </div>
        </div>

        <div className="card p-8">
          <h1 className="font-display text-2xl text-ink-950">Welcome back</h1>
          <p className="text-ink-600 mt-1 text-sm">
            Sign in to manage your appointments, services, and availability.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="label">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input mt-2"
                placeholder="agent@example.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="label">Password</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input mt-2"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-ink-500 mt-6">
          Access is restricted to authorized agents and office managers.
        </p>
      </div>
    </div>
  );
}
