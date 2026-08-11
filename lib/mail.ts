import nodemailer from "nodemailer";

type ResetParams = {
  to: string;
  username: string;
  resetUrl: string;
};

/**
 * Sends a password-reset email via Gmail SMTP.
 * If GMAIL_USER / GMAIL_APP_PASSWORD are unset (e.g. local dev), the reset
 * link is logged to the server console instead of being sent. This lets the
 * flow stay testable without committing real credentials.
 */
export async function sendPasswordReset({ to, username, resetUrl }: ResetParams) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const from = process.env.MAIL_FROM ?? "unlived <no-reply@unlived>";

  const subject = "reset your unlived password";
  const text =
    `hi ${username},\n\n` +
    `someone (hopefully you) asked to reset the password on your unlived account.\n` +
    `if it was you, open the link below within the next hour:\n\n` +
    `  ${resetUrl}\n\n` +
    `if it wasn't you, you can safely ignore this message — your account is still safe.\n\n` +
    `— unlived`;
  const html =
    `<div style="font-family:Georgia,serif;background:#f4f0e8;padding:48px 32px;color:#1c1816">` +
    `<div style="max-width:480px;margin:0 auto">` +
    `<p style="font-size:13px;letter-spacing:0.32em;text-transform:lowercase;opacity:0.6">unlived</p>` +
    `<h1 style="font-weight:300;font-size:28px;margin:24px 0 16px">hi ${username},</h1>` +
    `<p style="line-height:1.6">someone (hopefully you) asked to reset the password on your unlived account. ` +
    `if it was you, use the button below within the next hour.</p>` +
    `<a href="${resetUrl}" style="display:inline-block;margin:24px 0;padding:14px 28px;` +
    `background:#1c1816;color:#f4f0e8;text-decoration:none;letter-spacing:0.32em;` +
    `text-transform:lowercase;font-size:12px">reset password</a>` +
    `<p style="opacity:0.6;line-height:1.5;font-size:13px">if it wasn't you, you can safely ignore this message — your account is still safe.</p>` +
    `<hr style="border:none;border-top:1px solid #1c18160f;margin:32px 0"/>` +
    `<p style="font-size:11px;letter-spacing:0.32em;text-transform:lowercase;opacity:0.4">— unlived</p>` +
    `</div></div>`;

  if (!user || !pass) {
    /* eslint-disable-next-line no-console */
    console.log(
      "\n┌─ unlived: password reset (gmail not configured) ─────────\n" +
        `│  to:      ${to}\n` +
        `│  subject: ${subject}\n` +
        `│  link:    ${resetUrl}\n` +
        "└────────────────────────────────────────────────────────\n"
    );
    return { delivered: false, mode: "console" as const };
  }

  // If generic SMTP settings are provided prefer those (works with SendGrid/Mailgun/Postmark SMTP)
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  const transport = smtpHost
    ? nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort ?? 587,
        secure: smtpPort === 465,
        auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
      })
    : nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
      });

  await transport.sendMail({ from, to, subject, text, html });
  return { delivered: true, mode: smtpHost ? "smtp" as const : "gmail" as const };
}
