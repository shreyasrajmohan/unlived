/* visual theme tokens — used to tint the list page background and the tick */
export const THEMES = {
  bone: { bg: "bg-bone", text: "text-ink", accent: "text-rust" },
  clay: { bg: "bg-clay", text: "text-ink", accent: "text-rust" },
  moss: { bg: "bg-moss", text: "text-ink", accent: "text-bone" },
  rust: { bg: "bg-rust", text: "text-bone", accent: "text-bone" },
  dust: { bg: "bg-dust", text: "text-ink", accent: "text-rust" },
  ink: { bg: "bg-ink", text: "text-bone", accent: "text-rust" },
} as const;

export type ThemeKey = keyof typeof THEMES;