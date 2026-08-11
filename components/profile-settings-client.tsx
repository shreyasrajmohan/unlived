"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function ProfileSettingsClient({ email }: { email: string }) {
  const router = useRouter();
  const [nextEmail, setNextEmail] = useState(email);
  const [emailPassword, setEmailPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function updateEmail(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    start(async () => {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nextEmail, password: emailPassword }),
      });
      const data = (await response.json()) as { error?: string; email?: string };
      if (!response.ok) return setError(data.error ?? "could not update your email");
      setNextEmail(data.email ?? nextEmail);
      setEmailPassword("");
      setMessage("email updated");
      router.refresh();
    });
  }

  function deleteAccount(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    start(async () => {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, confirmation }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) return setError(data.error ?? "could not delete your account");
      router.push("/thank-you?account=deleted");
      router.refresh();
    });
  }

  return (
    <div className="space-y-12 max-w-xl">
      <form onSubmit={updateEmail} className="border border-ink/15 p-6 md:p-8 space-y-6">
        <div>
          <p className="caps opacity-60 mb-3">email address</p>
          <h2 className="text-2xl font-light">keep your sign-in current.</h2>
        </div>
        <label className="block">
          <span className="caps opacity-60">new personal email</span>
          <input className="field" type="email" value={nextEmail} onChange={(e) => setNextEmail(e.target.value)} required />
        </label>
        <label className="block">
          <span className="caps opacity-60">current password</span>
          <input className="field" type="password" value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <button className="btn btn-solid" disabled={pending}>{pending ? "savingâ€¦" : "save email"}</button>
      </form>

      <form onSubmit={deleteAccount} className="border border-rust/40 p-6 md:p-8 space-y-6">
        <div>
          <p className="caps text-rust mb-3">delete account</p>
          <h2 className="text-2xl font-light">leave nothing behind.</h2>
          <p className="mt-3 opacity-70 leading-relaxed">this permanently removes your profile, lists, and completed items. it cannot be undone.</p>
        </div>
        <label className="block">
          <span className="caps opacity-60">current password</span>
          <input className="field" type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <label className="block">
          <span className="caps opacity-60">type “delete my account” to confirm</span>
          <input className="field" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required />
        </label>
        <button className="btn border-rust text-rust hover:bg-rust hover:text-bone" disabled={pending}>delete my account</button>
      </form>

      {error && <p className="text-rust text-sm" role="alert">{error}</p>}
      {message && <p className="text-sm opacity-70" role="status">{message}</p>}
    </div>
  );
}
