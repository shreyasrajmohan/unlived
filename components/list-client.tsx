"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { THEMES, type ThemeKey } from "@/lib/themes";

type Item = { id: string; title: string; completed: boolean; createdAt: string };
type List = { id: string; title: string; theme: ThemeKey };

export function ListClient({ list, initialItems }: { list: List; initialItems: Item[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [draft, setDraft] = useState("");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(list.title);

  const theme = THEMES[list.theme];

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    setError(null);
    start(async () => {
      const r = await fetch(`/api/lists/${list.id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t }),
      });
      if (!r.ok) {
        setError("could not add item");
        return;
      }
      const created = (await r.json()) as Item;
      setItems((cur) => [...cur, { ...created, createdAt: created.createdAt }]);
      setDraft("");
    });
  }

  async function toggle(id: string, completed: boolean) {
    /* optimistic */
    setItems((cur) =>
      cur.map((it) =>
        it.id === id ? { ...it, completed, completedAt: completed ? new Date().toISOString() : undefined } as Item : it
      )
    );
    await fetch(`/api/lists/${list.id}/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
  }

  async function del(id: string) {
    setItems((cur) => cur.filter((it) => it.id !== id));
    await fetch(`/api/lists/${list.id}/items/${id}`, { method: "DELETE" });
  }

  async function saveTitle() {
    if (!titleDraft.trim() || titleDraft.trim() === list.title) {
      setEditingTitle(false);
      return;
    }
    await fetch(`/api/lists/${list.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: titleDraft.trim() }),
    });
    setEditingTitle(false);
    router.refresh();
  }

  async function changeTheme(next: ThemeKey) {
    await fetch(`/api/lists/${list.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: next }),
    });
    router.refresh();
  }

  const done = items.filter((i) => i.completed).length;

  return (
    <div className={`mt-8 ${theme.bg} ${theme.text} -mx-6 md:-mx-10 px-6 md:px-10 py-10 min-h-[60vh] rounded-sm`}>
      <header className="mb-12">
        {editingTitle ? (
          <input
            autoFocus
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveTitle();
              if (e.key === "Escape") setEditingTitle(false);
            }}
            className={`w-full bg-transparent border-b ${theme.text === "text-bone" ? "border-bone/40" : "border-ink/30"} text-4xl md:text-5xl font-light focus:outline-none`}
          />
        ) : (
          <h1
            onClick={() => setEditingTitle(true)}
            className="text-4xl md:text-6xl font-light cursor-text text-balance"
          >
            {list.title}
          </h1>
        )}
        <p className="opacity-60 mt-3">
          {done} of {items.length} crossed off
        </p>
      </header>

      {/* add new */}
      <form onSubmit={addItem} className="mb-10 flex gap-3 items-center">
        <input
          className={`field ${theme.text === "text-bone" ? "border-bone/40" : "border-ink/30"}`}
          placeholder="something new to live"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="btn btn-solid whitespace-nowrap" disabled={pending}>
          add
        </button>
      </form>
      {error && <p className="text-sm opacity-80 mb-4">{error}</p>}

      {/* items */}
      <ul className="space-y-1">
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.li
              key={it.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-3 border-b border-current/15"
            >
              <TickButton
                completed={it.completed}
                onClick={() => toggle(it.id, !it.completed)}
                accent={theme.accent}
              />
              <span
                className={`text-lg leading-snug text-balance transition-all ${
                  it.completed ? "line-through opacity-50" : ""
                }`}
              >
                {it.title}
              </span>
              <button
                onClick={() => del(it.id)}
                aria-label="delete item"
                className="opacity-30 group-hover:opacity-100 transition text-xs"
              >
                ×
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        {items.length === 0 && (
          <li className="opacity-60 py-6">no items yet. add your first one above.</li>
        )}
      </ul>

      {/* theme switcher */}
      <div className="mt-16 pt-8 border-t border-current/15">
        <p className="caps opacity-60 mb-4">palette</p>
        <div className="flex gap-3 flex-wrap">
          {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => changeTheme(k)}
              aria-pressed={k === list.theme}
              className={`w-10 h-10 border ${
                THEMES[k].bg
              } ${k === list.theme ? "ring-2 ring-offset-2 ring-current/30" : ""}`}
              aria-label={k}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The custom tick — a small drawn check that animates in when an item is
 * marked complete. Shape and timing are tuned to feel rewarding without
 * being noisy.
 */
function TickButton({
  completed,
  onClick,
  accent,
}: {
  completed: boolean;
  onClick: () => void;
  accent: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={completed}
      aria-label={completed ? "marked complete" : "mark complete"}
      className={`relative w-7 h-7 border border-current/50 rounded-full flex items-center justify-center transition-colors hover:bg-current/5`}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4 overflow-visible">
        <motion.path
          d="M5 12 L10 17 L19 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={accent}
          initial={false}
          animate={{
            pathLength: completed ? 1 : 0,
            opacity: completed ? 1 : 0,
          }}
          transition={{ duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
        />
      </svg>
      {!completed && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.4, 0], opacity: [0, 0.6, 0] }}
          transition={{ duration: 0.6 }}
          key={completed ? "on" : "off"}
          className={`absolute inset-0 rounded-full ${accent}`}
          style={{ background: "currentColor", opacity: 0.08 }}
        />
      )}
    </button>
  );
}