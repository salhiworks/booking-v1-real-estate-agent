// Production build without Supabase config: never show demo data or a fake
// dashboard. Tell the site owner what to add instead.
export default function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-stone-grad">
      <div className="card max-w-lg w-full p-8 text-center">
        <h1 className="font-display text-2xl text-ink-950">
          This website isn't connected to its database yet.
        </h1>
        <p className="text-ink-600 mt-3 text-sm">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
