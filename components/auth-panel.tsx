"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RULES, checkPassword } from "@/lib/password";

type Mode = "login" | "signup" | "forgot";

export function AuthPanel() {
  const search = useSearchParams();
  const initial = (search.get("mode") === "signup" ? "signup" : "login") as Mode;
  const [mode, setMode] = useState<Mode>(initial);
  useEffect(() => {
    if (search.get("mode") === "signup" && mode !== "signup") setMode("signup");
    if (search.get("forgot") === "1" && mode !== "forgot") setMode("forgot");
  }, [search, mode]);

  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // login form
  const [identifier, setIdentifier] = useState("");
  const [loginPw, setLoginPw] = useState("");

  // signup form
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [signupPw, setSignupPw] = useState("");
  const pw = useMemo(() => checkPassword(signupPw), [signupPw]);

  // forgot
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ identifier, password: loginPw }),
      });
      let data: any = {};
      try {
        data = await r.json();
      } catch (err) {
        const txt = await r.text().catch(() => "");
        console.error("login: non-json response", r.status, r.statusText, txt);
        if (!r.ok) {
          setError(`${r.status} ${r.statusText}${txt ? `: ${txt}` : ""}`);
          return;
        }
      }
      if (!r.ok) {
        console.error("login failed", r.status, r.statusText, data);
        setError(data.error ?? "could not sign in");
        return;
      }
      router.push(data.redirect ?? "/dashboard");
      router.refresh();
    });
  }

  async function submitSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!pw.ok) {
      setError("password does not meet security requirements");
      return;
    }
    start(async () => {
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username, email, password: signupPw }),
      });
      let data: any = {};
      try {
        data = await r.json();
      } catch (err) {
        const txt = await r.text().catch(() => "");
        console.error("signup: non-json response", r.status, r.statusText, txt);
        if (!r.ok) {
          setError(`${r.status} ${r.statusText}${txt ? `: ${txt}` : ""}`);
          return;
        }
      }
      if (!r.ok) {
        console.error("signup failed", r.status, r.statusText, data);
        setError(data.error ?? "could not create account");
        return;
      }
      router.push(data.redirect ?? "/thank-you");
      router.refresh();
    });
  }

  async function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const r = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: forgotEmail }),
      });
      if (!r.ok) {
        const txt = await r.text().catch(() => "");
        console.error("forgot password failed", r.status, r.statusText, txt);
        setError("something went wrong, please try again");
        return;
      }
      setForgotSent(true);
    });
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {mode === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="text-4xl md:text-5xl font-light mb-2">welcome back.</h1>
            <p className="opacity-60 mb-10">pick up where you left off.</p>
            <form onSubmit={submitLogin} className="space-y-6">
              <label className="block">
                <span className="caps opacity-60">username or email</span>
                <input
                  required
                  autoComplete="username"
                  className="field"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="caps opacity-60">password</span>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  className="field"
                  value={loginPw}
                  onChange={(e) => setLoginPw(e.target.value)}
                />
              </label>
              {error && (
                <p className="text-sm text-rust" role="alert">
                  {error}
                </p>
              )}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-xs font-mono opacity-60 hover:opacity-100 link-underline"
                >
                  forgot password?
                </button>
                <button className="btn btn-solid" disabled={pending}>
                  {pending ? "…" : "sign in"}
                </button>
              </div>
              <p className="text-sm opacity-60 pt-6">
                new here?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="link-underline"
                >
                  make an account
                </button>
                .
              </p>
            </form>
          </motion.div>
        )}

        {mode === "signup" && (
          <motion.div
            key="signup"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="text-4xl md:text-5xl font-light mb-2">begin here.</h1>
            <p className="opacity-60 mb-10">
              one account, for the things you have not yet lived.
            </p>
            <form onSubmit={submitSignup} className="space-y-6">
              <label className="block">
                <span className="caps opacity-60">username</span>
                <input
                  required
                  autoComplete="username"
                  className="field"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                />
              </label>
              <label className="block">
                <span className="caps opacity-60">email</span>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  className="field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <span className="text-xs opacity-50 block mt-2">
                  personal use only — gmail, hotmail, outlook, yahoo, icloud & similar.
                </span>
              </label>
              <label className="block">
                <span className="caps opacity-60">password</span>
                <input
                  required
                  type="password"
                  autoComplete="new-password"
                  className="field"
                  value={signupPw}
                  onChange={(e) => setSignupPw(e.target.value)}
                />
                {signupPw.length > 0 && (
                  <ul className="text-xs mt-3 space-y-1 opacity-70">
                    {RULES.map((r) => {
                      const failed = pw.ok === false && pw.rules.includes(r);
                      return (
                        <li
                          key={r}
                          className={failed ? "text-rust" : "opacity-50"}
                          aria-current={failed ? "true" : undefined}
                        >
                          {failed ? "✕" : "·"} {r}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </label>
              {error && (
                <p className="text-sm text-rust" role="alert">
                  {error}
                </p>
              )}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-xs font-mono opacity-60 hover:opacity-100 link-underline"
                >
                  i already have an account
                </button>
                <button className="btn btn-solid" disabled={pending || !pw.ok}>
                  {pending ? "…" : "create account"}
                </button>
              </div>
              <p className="text-xs opacity-50 pt-4">
                by signing up you agree to be a kind, single human on this site.
              </p>
            </form>
          </motion.div>
        )}

        {mode === "forgot" && (
          <motion.div
            key="forgot"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="text-4xl md:text-5xl font-light mb-2">forgot.</h1>
            <p className="opacity-60 mb-10">
              enter your email and we'll send a link to set a new password.
            </p>
            {forgotSent ? (
              <div className="space-y-6">
                <p className="text-base">
                  if that email is on file, a reset link is on its way. it expires in an hour.
                </p>
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="btn"
                >
                  back to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={submitForgot} className="space-y-6">
                <label className="block">
                  <span className="caps opacity-60">email</span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    className="field"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                  />
                </label>
                {error && (
                  <p className="text-sm text-rust" role="alert">
                    {error}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="text-xs font-mono opacity-60 link-underline"
                  >
                    back
                  </button>
                  <button className="btn btn-solid" disabled={pending}>
                    {pending ? "…" : "send reset link"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-12 text-xs opacity-50">
        having trouble?{" "}
        <Link href="/about#contact" className="link-underline">
          contact
        </Link>
        .
      </p>
    </div>
  );
}
