/**
 * Password rules enforced at signup AND on password reset.
 *
 * Requirements:
 *   - at least 10 characters
 *   - at least one lowercase letter
 *   - at least one uppercase letter
 *   - at least one digit
 *   - at least one symbol (anything non-alphanumeric)
 *   - no whitespace
 */

export type PasswordCheck =
  | { ok: true }
  | { ok: false; rules: string[] };

export const RULES = [
  "at least 10 characters",
  "one lowercase letter (a–z)",
  "one uppercase letter (a–z)",
  "one digit (0–9)",
  "one symbol (e.g. ! @ # ?)",
  "no whitespace",
] as const;

export function checkPassword(pw: string): PasswordCheck {
  const failed: string[] = [];
  if (pw.length < 10) failed.push(RULES[0]);
  if (!/[a-z]/.test(pw)) failed.push(RULES[1]);
  if (!/[A-Z]/.test(pw)) failed.push(RULES[2]);
  if (!/[0-9]/.test(pw)) failed.push(RULES[3]);
  if (!/[^A-Za-z0-9]/.test(pw)) failed.push(RULES[4]);
  if (/\s/.test(pw)) failed.push(RULES[5]);
  if (failed.length) return { ok: false, rules: failed };
  return { ok: true };
}
