import { ShieldOff } from "lucide-react";

interface UnauthorizedProps {
  email?: string | null;
  onSignOut: () => void;
}

export default function Unauthorized({ email, onSignOut }: UnauthorizedProps) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-stone-grad">
      <div className="max-w-md w-full card p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-sand-700">
          <ShieldOff className="h-6 w-6" />
        </span>
        <h1 className="font-display text-2xl text-ink-950 mt-5">
          You are signed in, but you are not authorized as an admin.
        </h1>
        <p className="text-ink-600 mt-3 text-sm">
          {email && (
            <>
              Account: <span className="font-medium text-ink-800">{email}</span>
              <br />
            </>
          )}
          If this looks wrong, please contact the office administrator.
        </p>
        <button onClick={onSignOut} className="btn-primary mt-7 mx-auto">
          Sign out
        </button>
      </div>
    </div>
  );
}
