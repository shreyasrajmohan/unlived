"use client";

import { useEffect, useState } from "react";

/**
 * Custom cursor — a small arrowhead, smaller than the windows default.
 * The system cursor is hidden globally for pointer-capable devices.
 */
export function Cursor() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    let raf = 0;
    let latest = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      latest = { x: e.clientX, y: e.clientY };
      if (!raf) {
        raf = requestAnimationFrame(() => {
          setPos(latest);
          raf = 0;
        });
      }
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    // Force-hide the system cursor using inline styles to avoid double-cursor.
    // Preserve text caret for inputs and contenteditable elements.
    const setInlineCursor = () => {
      try {
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
        document.documentElement.style.cursor = "none";
        const inputs = document.querySelectorAll("input, textarea, select, [contenteditable]");
        inputs.forEach((el) => {
          if (el instanceof HTMLElement) el.style.cursor = "text";
        });
      } catch (e) {
        // best-effort only
      }
    };
    setInlineCursor();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      try {
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
        document.documentElement.style.cursor = "";
        const inputs = document.querySelectorAll("input, textarea, select, [contenteditable]");
        inputs.forEach((el) => {
          if (el instanceof HTMLElement) el.style.cursor = "";
        });
      } catch (e) {}
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!pos) return null;
  return (
    <svg
      className="cursor-glyph pointer-events-none fixed top-0 left-0 z-[9999] mix-blend-difference"
      style={{
        transform: `translate(${pos.x}px, ${pos.y}px) scale(${pressed ? 0.6 : 1})`,
        transition: "transform 0.08s ease-out",
      }}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1 1 L1 11 L4 8 L6 13 L8 12 L6 7 L11 7 Z"
        fill="white"
        stroke="white"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
