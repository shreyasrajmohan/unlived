"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { motion } from "framer-motion";
import { RULES, checkPassword } from "@/lib/password";

export default function ResetPage() {
  const search = useSearchParams();
  const router = useRouter();
  const token = search.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const pw = useMemo(() => checkPassword(password), [password]);

  /* if the token is missing entirely, show an immediate error and bail */
  useEffect(() => {
    if (!token) setError("missing or invalid reset link");
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token) return;
    if (!pw.ok) {
      setError("password does not meet security requirements");
      return;
    }
    if (password !== confirm) {
      setError("passwords do not match");
      return;
    }
    start(async () => {
      const r = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(data.error ?? "could not reset password");
        return;
      }
      router.push(data.redirect ?? "/dashboard?reset=1");
      router.refresh();
    });
  }

  return (
    <main className="h-screen w-screen flex items-center justify-center px-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md mx-auto"
      >
        <h1 className="text-4xl md:text-5xl font-light mb-2">set a new password.</h1>
        <p className="opacity-60 mb-10">
          pick something strong and easy for you to remember.
        </p>
        <form onSubmit={submit} className="space-y-6">
          <label className="block">
            <span className="caps opacity-60">new password</span>
            <input
              required
              type="password"
              autoComplete="new-password"
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {password.length > 0 && (
              <ul className="text-xs mt-3 space-y-1 opacity-70">
                {RULES.map((r) => {
                  const failed = pw.ok === false && pw.rules.includes(r);
                  return (
                    <li key={r} className={failed ? "text-rust" : "opacity-50"}>
                      {failed ? "✕" : "·"} {r}
                    </li>
                  );
                })}
              </ul>
            )}
          </label>
          <label className="block">
            <span className="caps opacity-60">confirm password</span>
            <input
              required
              type="password"
              autoComplete="new-password"
              className="field"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          {error && (
            <p className="text-sm text-rust" role="alert">
              {error}
            </p>
          )}
          <div className="flex justify-end pt-2">
            <button className="btn btn-solid" disabled={pending || !pw.ok || !token}>
              {pending ? "…" : "save new password"}
            </button>
          </div>
        </form>
      </motion.div>
    </main>
  );
}
