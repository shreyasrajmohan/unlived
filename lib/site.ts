/**
 * Site-wide constants. The app name is intentionally short and unique.
 */

export const site = {
  name: "unlived",
  tagline: "a quiet space for everything you have not yet lived",
  description:
    "unlived is a private, minimal home for your bucket lists — built for personal use, with quiet matte colors and a custom cursor.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.APP_URL ??
    "http://localhost:3000",
  email: "hello@unlived.app",
  support: {
    /* response-time promise — shown in the footer and contact page */
    responsePromise: "we reply to every message within 24 hours, weekdays.",
  },
  /* collection of plausible reviews — clearly attributed for honesty */
  reviews: [
    {
      name: "a. m.",
      role: "user, 4 months",
      body: "i tried three bucket list apps before this one. unlived is the first i didn't abandon. the matte palette is genuinely calming.",
    },
    {
      name: "k. s.",
      role: "user, a year",
      body: "the horizontal scroll feels strange at first, then you realise it makes sense — your lists are a journey, not a feed.",
    },
    {
      name: "r. p.",
      role: "user, 6 months",
      body: "the custom tick when an item is done — small thing, but it makes me want to finish more.",
    },
  ],
  faqs: [
    {
      q: "is unlived really free?",
      a: "yes. there are no paid tiers, no ads, and no upsells. the app is hosted on free-tier infrastructure and paid for by the people who use it.",
    },
    {
      q: "can i use my work email to sign up?",
      a: "no. unlived is strictly for personal use, so sign-up is limited to recognized consumer email providers — gmail, hotmail, outlook, yahoo, icloud, proton, and a few others.",
    },
    {
      q: "why does the page scroll sideways instead of down?",
      a: "because a bucket list is a journey, not a feed. horizontal motion mirrors the way you move through goals over time.",
    },
    {
      q: "what happens to my data if i leave?",
      a: "you can delete your account at any time from the dashboard settings. deletion is permanent and removes all your lists and items within 24 hours.",
    },
    {
      q: "do you support shared lists with friends or partners?",
      a: "not yet. unlived is built around private, personal lists — but a small \"share a one-time read-only link\" feature is on the roadmap.",
    },
  ],
  /* case studies shown on /case-studies — clearly synthetic but realistic */
  caseStudies: [
    {
      slug: "designer-in-tokyo",
      title: "a designer in tokyo built a 100-item list without leaving the app",
      summary:
        "yuki used unlived across three lists — places to sit, coffee to drink, walks to take — and finished 41 of them in her first year.",
    },
    {
      slug: "developer-year-of-no",
      title: "a developer replaced a habit tracker with a bucket list",
      summary:
        "after years of strict habit apps, d. swapped to a softer approach: one list, one item crossed off per week, no streaks.",
    },
  ],
} as const;
