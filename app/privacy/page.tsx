import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata = {
  title: "privacy policy",
  description: "what unlived collects, stores, and never shares.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen w-screen overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-24 pb-24">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "privacy" }]} />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-4">privacy</p>
          <h1 className="text-4xl md:text-6xl font-light text-balance">
            your lists are yours.
          </h1>
        </header>

        <div className="space-y-6 opacity-80 leading-relaxed">
          <p><strong>what we collect.</strong> an email address, a username, a hashed password, and the bucket lists and items you create. that's it.</p>
          <p><strong>what we never do.</strong> we never sell, share, rent, or trade your data with anyone. there are no third-party trackers inside the app. the only external request is to google analytics (anonymised ip) — and you can opt out by using a tracker blocker.</p>
          <p><strong>passwords.</strong> stored as argon2id hashes. never stored, transmitted, or logged in plaintext.</p>
          <p><strong>cookies.</strong> one session cookie for authentication. no advertising cookies.</p>
          <p><strong>your right to delete.</strong> you can delete your account at any time from the dashboard. deletion removes your account, lists, and items permanently within 24 hours.</p>
          <p><strong>data location.</strong> stored in a managed postgres database. backups are encrypted at rest.</p>
          <p><strong>children.</strong> unlived is for adults. please don't sign up if you're under 16.</p>
          <p><strong>changes.</strong> if this policy changes, we'll email every active account and post a notice on the dashboard.</p>
        </div>

        <p className="mt-12 text-xs opacity-60">last updated: today.</p>
      </div>
    </main>
  );
}