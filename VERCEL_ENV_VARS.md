# Vercel Environment Variables — exact values to paste

Paste these keys & values into Vercel → Project → Settings → Environment Variables.
Set the Environment for each as noted (Production / Preview / Development).

- `DATABASE_URL` (Production, Preview, Development)
  - Description: Postgres connection string for your Neon/Supabase database.
  - Example: `postgres://user:password@db-host:5432/unlived`

- `NEXT_PUBLIC_SITE_URL` (Production)
  - Description: Public URL used for canonical/meta tags and links in emails.
  - Example: `https://unlived.com`

- `APP_URL` (Production)
  - Description: Base URL used by server code for building absolute links.
  - Example: `https://unlived.com`

- `SESSION_SECRET` (Production, Preview)
  - Description: A secure random secret (32+ bytes) used for any signed tokens.
  - Example: `openssl rand -base64 32`

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (Production)
  - Description: SMTP relay credentials for transactional emails.
  - Common SendGrid example:
    - `SMTP_HOST` = `smtp.sendgrid.net`
    - `SMTP_PORT` = `587`
    - `SMTP_USER` = `apikey`
    - `SMTP_PASS` = `<your_sendgrid_api_key>`

- `MAIL_FROM` (Production)
  - Description: From address for outgoing emails.
  - Example: `unlived <no-reply@unlived.com>`

- `NEXT_PUBLIC_GA_ID` (Production, Preview — optional)
  - Description: Google Analytics 4 measurement ID (if using GA).
  - Example: `G-XXXXXXXXXX`

- `GMAIL_USER`, `GMAIL_APP_PASSWORD` (optional; fallback)
  - Description: Only if you prefer Gmail SMTP; otherwise leave empty.

Notes and recommendations
- Set `DATABASE_URL` to a dedicated production database (Neon/Supabase). Use a separate dev DB for Preview if you want isolation.
- Use a transactional email provider (SendGrid/Mailgun/Postmark) and configure the `SMTP_*` variables. Avoid using personal Gmail for production.
- In Vercel, add variables for `Production` and `Preview` where appropriate. For local development copy values into `.env.local`.

Vercel CLI snippet (optional)
```bash
# Set a production env var using vercel CLI
vercel env add DATABASE_URL production
# Then paste the value when prompted.
```
