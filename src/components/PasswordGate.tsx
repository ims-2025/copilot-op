"use client";
import { useEffect, useState } from "react";

const PASSCODE = "IGMS2026";

export function PasswordGate({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("oc.gate") === "1") setOk(true);
    } catch {}
  }, []);

  if (ok) return <>{children}</>;

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-bg-raised p-7 shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-accent text-black grid place-items-center font-semibold">O</div>
          <div>
            <div className="font-semibold tracking-tight">Operator cockpit</div>
            <div className="text-xs text-fg-muted">Managed services dashboard</div>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === PASSCODE) {
              try { sessionStorage.setItem("oc.gate", "1"); } catch {}
              setOk(true);
            } else {
              setErr(true);
            }
          }}
        >
          <label className="block text-xs uppercase tracking-wider text-fg-subtle mb-2">Access password</label>
          <input
            type="password"
            value={pw}
            onChange={(e) => { setPw(e.target.value); setErr(false); }}
            className="w-full px-3 py-2.5 bg-bg-elevated rounded-lg border border-border focus:border-accent outline-none text-sm"
            placeholder="••••••••"
            autoFocus
          />
          {err && <div className="text-2xs text-neg mt-2">Incorrect passcode.</div>}
          <button type="submit" className="mt-4 w-full py-2.5 rounded-lg bg-accent text-black font-medium text-sm hover:opacity-90 transition">
            Enter
          </button>
          <div className="mt-5 text-2xs text-fg-subtle leading-relaxed">
            Demo data only. Production builds wire real casino platform, customer.io, and analytics warehouse adapters.
          </div>
        </form>
      </div>
    </div>
  );
}
