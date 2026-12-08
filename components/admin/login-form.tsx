"use client";

import { Loader2, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";

export function LoginForm({ logoText, configured }: { logoText: string; configured: boolean }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (response.ok) {
      window.location.reload();
      return;
    }
    const data = await response.json().catch(() => ({}));
    setError(data.error || "Could not sign in.");
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b3b30] bg-[radial-gradient(circle_at_20%_0%,rgba(34,168,107,0.25),transparent_50%)] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf5f0] text-[#147a5c]"><LockKeyhole size={22} /></span>
          <p className="text-[18px] font-bold tracking-[0.22em] text-[#0b3b30]">{logoText}</p>
          <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#b7791f]">Admin panel</p>
        </div>
        {configured ? (
          <form onSubmit={submit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-[13px] font-semibold text-[#17241f]">Password</span>
              <input
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-[#d6ddd9] px-3 py-2.5 text-[14px] outline-none focus:border-[#147a5c] focus:ring-2 focus:ring-[#147a5c]/20"
              />
            </label>
            {error && <p className="text-[13px] text-[#e2533a]" role="alert">{error}</p>}
            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#f4b223] py-2.5 text-[14px] font-bold text-[#082d25] transition hover:brightness-105 disabled:opacity-60">
              {busy && <Loader2 size={16} className="animate-spin" />} Sign in
            </button>
          </form>
        ) : (
          <div className="space-y-3 rounded-xl bg-[#fff8e6] p-4 text-[13px] leading-relaxed text-[#6b5313]">
            <p className="font-semibold">The admin panel is not set up yet.</p>
            <p>In Vercel, open the project → Settings → Environment Variables, add <code className="rounded bg-white px-1">ADMIN_PASSWORD</code> with a strong password, then redeploy.</p>
          </div>
        )}
      </div>
    </main>
  );
}
