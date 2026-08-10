"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type DashboardList = {
  id: string;
  title: string;
  theme: string;
  createdAt: string;
  counts: { total: number; done: number };
};

const THEMES = [
  { key: "bone", label: "bone", css: "bg-bone border-ink/30" },
  { key: "clay", label: "clay", css: "bg-clay border-ink/30" },
  { key: "moss", label: "moss", css: "bg-moss border-ink/30" },
  { key: "rust", label: "rust", css: "bg-rust border-ink/30" },
  { key: "dust", label: "dust", css: "bg-dust border-ink/30" },
  { key: "ink", label: "ink", css: "bg-ink text-bone border-ink" },
] as const;

type ThemeKey = (typeof THEMES)[number]["key"];

export function DashboardClient({ initial }: { initial: DashboardList[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [theme, setTheme] = useState<ThemeKey>("bone");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);
    start(async () => {
      const r = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), theme }),
      });
      if (!r.ok) {
        setError("could not create the list");
        return;
      }
      const data = (await r.json()) as { id: string };
      router.push(`/lists/${data.id}`);
    });
  }

  async function del(id: string) {
    if (!confirm("delete this list and all its items?")) return;
    await fetch(`/api/lists/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      {/* create new */}
      <section className="mb-16 border border-ink/15 p-6 md:p-8">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl font-light">make a new list</h2>
          {!creating && (
            <button onClick={() => setCreating(true)} className="btn">
              + new
            </button>
          )}
        </div>
        {creating && (
          <form onSubmit={create} className="space-y-6">
            <label className="block">
              <span className="caps opacity-60">title</span>
              <input
                required
                className="field"
                placeholder="places to sit quietly"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            </label>
            <div>
              <span className="caps opacity-60">choose a palette</span>
              <div className="mt-4 flex gap-3 flex-wrap">
                {THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTheme(t.key)}
                    aria-pressed={theme === t.key}
                    className={`relative w-14 h-14 border ${t.css} ${
                      theme === t.key ? "ring-2 ring-offset-2 ring-ink ring-offset-bone" : ""
                    }`}
                    aria-label={t.label}
                  />
                ))}
              </div>
            </div>
            {error && <p className="text-sm text-rust">{error}</p>}
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setTitle("");
                }}
                className="btn btn-ghost"
              >
                cancel
              </button>
              <button className="btn btn-solid" disabled={pending}>
                {pending ? "…" : "create"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* existing lists */}
      <section>
        <h2 className="text-2xl font-light mb-6">your lists</h2>
        {initial.length === 0 ? (
          <p className="opacity-60">
            no lists yet. start your first one above — keep it simple, keep it real.
          </p>
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {initial.map((l) => (
              <li
                key={l.id}
                className={`border border-ink/15 p-6 hover:border-ink/40 transition group ${
                  l.theme === "ink" ? "bg-ink text-bone" : ""
                }`}
              >
                <Link href={`/lists/${l.id}`} className="block">
                  <h3 className="text-xl font-light text-balance mb-3 group-hover:italic transition">
                    {l.title}
                  </h3>
                  <p className="opacity-60 text-sm">
                    {l.counts.done} / {l.counts.total} crossed off
                  </p>
                </Link>
                <div className="mt-6 flex justify-between items-center">
                  <span className="caps opacity-50">{l.theme}</span>
                  <button
                    type="button"
                    onClick={() => del(l.id)}
                    className="text-xs opacity-50 hover:opacity-100 link-underline"
                  >
                    delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
