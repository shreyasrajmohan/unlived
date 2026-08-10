# unlived

> a quiet space for everything you have not yet lived.

unlived is a private, minimal bucket-list app — built for personal use, hosted free, and designed to stay out of your way. the page scrolls horizontally. the cursor is custom-drawn. the palette is matte.

![screenshot of the unlived landing page](./public/og/default.svg)

---

## features

- **private lists** — your bucket lists are yours alone; never shared, never public
- **matte palette** — six quiet themes (bone, clay, moss, rust, dust, ink), pick what feels right
- **horizontal scroll** — your list is a journey; the page moves like one
- **custom tick** — crossing something off feels like a small reward
- **strong auth** — argon2id-hashed passwords, opaque session cookies, signed reset tokens, httpOnly / SameSite=Lax
- **personal-use only** — sign-up accepts recognized consumer email providers (`@gmail.com`, `@hotmail.com`, `@outlook.com`, `@yahoo.com`, `@icloud.com`, `@proton.me`, …) and rejects company / professional addresses
- **password rules** — at signup and reset, with live feedback
- **forgot password** — emails a one-time link valid for 60 minutes
- **seo-friendly** — sitemap, robots.txt, og image, structured data, unique page titles, meta descriptions, breadcrumbs
- **privacy-respecting analytics** — google analytics 4 with anonymised ip

## stack

- [next.js 15](https://nextjs.org) with the app router (react 19, server actions)
- [typescript](https://www.typescriptlang.org) end to end
- [tailwind css](https://tailwindcss.com) for utility styling, with a custom matte palette
- [framer motion](https://www.framer.com/motion/) for the smooth scroll-driven landings
- [drizzle orm](https://orm.drizzle.team) on [neon postgres](https://neon.tech) (serverless)
- [argon2](https://github.com/ranisalt/node-argon2) for password hashing
- [zod](https://zod.dev) for input validation
- [nodemailer](https://nodemailer.com) for transactional email (gmail smtp)

## getting started

### 1. clone and install

```bash
git clone https://github.com/your-name/unlived.git
cd unlived
npm install
```

### 2. create a free postgres database

the app expects a postgres connection string. the simplest option is [neon](https://neon.tech) — sign up, create a project, copy the connection string.

### 3. configure environment

```bash
cp .env.example .env.local
```

fill in:

- `DATABASE_URL` — your neon connection string
- `SESSION_SECRET` — `openssl rand -base64 32`
- `APP_URL` — `http://localhost:3000` for local dev
- `NEXT_PUBLIC_GA_ID` — your google analytics 4 measurement id (optional)
- `GMAIL_USER` / `GMAIL_APP_PASSWORD` — for sending password-reset emails (leave blank to print the reset link to the server console instead)

### 4. push the schema and run

```bash
npm run db:push
npm run dev
```

the app is at <http://localhost:3000>.

### optional: seed a demo account

```bash
npm run db:seed
```

creates `demo@unlived.app` with one list of four items (the password is set to `demonstration-not-real` — change it before deploying).

## deployment

unlived is built for [vercel](https://vercel.com):

1. push the repo to github
2. import it in vercel
3. add the same env vars from `.env.local` to the vercel project
4. set the production `APP_URL` to your real domain
5. deploy

neon's free tier is enough for personal use; you'll want to upgrade only if you start sharing it widely.

## project structure

```
app/
  about/         about + contact
  api/           auth and crud routes
  case-studies/  case studies index + per-study pages
  dashboard/     authenticated user dashboard
  faqs/          five-question faq page
  lists/[id]/    per-bucket-list view
  login/         combined login + signup + forgot-password panel
  privacy/       privacy policy
  reset/         password reset page
  thank-you/     post-signup welcome page
  not-found.tsx  custom 404
components/      client + server components
db/              schema, client, seed, migrations
lib/             auth, session, mail, validation, site constants
public/          static assets (favicon, og image)
```

## security

- passwords hashed with argon2id (memory 19 mib, time 2)
- sessions: opaque random token stored server-side, sha-256 hashed at rest
- password-reset tokens are single-use, expire after 60 minutes
- cookies are httpOnly, SameSite=Lax, and `Secure` in production
- csrf protection on every mutation route is delegated to next's server actions; raw api routes check the session cookie and content-type

## privacy

see [the privacy policy](./app/privacy/page.tsx) for the full text. short version: nothing leaves the database except password-reset emails and google analytics. no third-party trackers in-app. you can delete everything at any time.

## licence

MIT — see [LICENSE](./LICENSE).

## acknowledgements

made by hand in a quiet corner of the internet.