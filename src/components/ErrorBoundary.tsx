import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface State {
  error: Error | null;
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    // eslint-disable-next-line no-console
    console.error("App error boundary caught:", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-stone-grad">
        <div className="card max-w-lg w-full p-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand-100 text-sand-700">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <h1 className="font-display text-2xl text-ink-950 mt-5">
            Something went wrong loading the app.
          </h1>
          <p className="text-ink-600 mt-2 text-sm">
            The page hit a runtime error. Check the browser console for details — the message below
            may help.
          </p>
          <pre className="mt-5 rounded-xl bg-ink-950 text-ink-100 p-4 text-[12px] overflow-x-auto">
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <button
            onClick={() => location.reload()}
            className="btn-primary mt-6"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
