/**
 * Personal-use email allowlist.
 * Accepts free, recognized consumer email providers only.
 * Rejects professional / company email addresses.
 *
 * The list below covers the major recognized consumer providers.
 * Add new entries here if a new free provider is to be supported.
 */

const ALLOWED_DOMAINS = new Set([
  // google
  "gmail.com",
  "googlemail.com",
  // microsoft
  "hotmail.com",
  "hotmail.co.uk",
  "hotmail.fr",
  "hotmail.it",
  "hotmail.es",
  "hotmail.de",
  "live.com",
  "live.co.uk",
  "outlook.com",
  "outlook.in",
  "outlook.fr",
  "msn.com",
  // yahoo
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.co.in",
  "yahoo.fr",
  "yahoo.de",
  "yahoo.it",
  "ymail.com",
  "rocketmail.com",
  // apple
  "icloud.com",
  "me.com",
  "mac.com",
  // aol
  "aol.com",
  "aim.com",
  // proton
  "proton.me",
  "protonmail.com",
  "pm.me",
  // gmx / mail.com family
  "gmail.com",
  "mail.com",
  "gmx.com",
  "gmx.de",
  "gmx.net",
  // fastmail
  "fastmail.com",
  "fastmail.fm",
  // tutanota
  "tutanota.com",
  "tuta.io",
  // zoho
  "zoho.com",
  // yandex
  "yandex.com",
  "yandex.ru",
]);

/* known business / personal-domain masquerades we always reject */
const HARD_BLOCK = new Set([
  "github.com",
  "users.noreply.github.com",
]);

export type EmailCheck =
  | { ok: true; domain: string }
  | { ok: false; reason: string };

export function checkEmail(email: string): EmailCheck {
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.lastIndexOf("@");
  if (at === -1 || at === trimmed.length - 1) {
    return { ok: false, reason: "enter a valid email address" };
  }
  const domain = trimmed.slice(at + 1);
  if (HARD_BLOCK.has(domain)) {
    return { ok: false, reason: "this email provider is not supported" };
  }
  if (!ALLOWED_DOMAINS.has(domain)) {
    return {
      ok: false,
      reason:
        "sign-up is for personal use only — please use a recognized consumer email (@gmail.com, @hotmail.com, @outlook.com, @yahoo.com, @icloud.com, etc.)",
    };
  }
  return { ok: true, domain };
}

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export function checkUsername(name: string): EmailCheck {
  const lower = name.trim().toLowerCase();
  if (!USERNAME_RE.test(lower)) {
    return {
      ok: false,
      reason:
        "username must be 3–20 characters, lowercase letters, numbers, or underscores",
    };
  }
  return { ok: true, domain: lower };
}
