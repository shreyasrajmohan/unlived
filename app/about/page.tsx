import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { site } from "@/lib/site";

export const metadata = {
  title: "about",
  description: "why unlived exists, who made it, and how to get in touch.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen w-screen overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-24 pb-24">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "about" }]} />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-4">about</p>
          <h1 className="text-4xl md:text-6xl font-light text-balance">
            a quiet space,
            <br />
            <span className="italic text-rust">made on purpose.</span>
          </h1>
        </header>

        <div className="space-y-6 opacity-80 leading-relaxed text-lg max-w-2xl">
          <p>
            unlived is a bucket list app for people who don't want another feed. built for personal use. hosted on free infrastructure. written by hand in a quiet corner of the internet.
          </p>
          <p>
            we don't believe in streaks, badges, or "social" features. we believe in matte colors, a small custom cursor, and a list that grows with you.
          </p>
        </div>
        <figure className="mt-12 rounded-sm overflow-hidden border border-ink/10">
          <img
            src="/og/default.svg"
            alt="preview of the unlived landing page in a quiet matte interface"
            className="w-full h-auto"
          />
          <figcaption className="text-xs opacity-50 p-4">
            a simple screenshot preview of unlived's landing experience.
          </figcaption>
        </figure>

        <section id="contact" className="mt-16 pt-12 border-t border-ink/10">
          <p className="caps opacity-60 mb-4">get in touch</p>
          <h2 className="text-3xl md:text-4xl font-light text-balance mb-6">
            we read every message.
          </h2>
          <p className="opacity-70 mb-2">{site.support.responsePromise}</p>
          <p className="opacity-80">
            email:{" "}
            <a href={`mailto:${site.email}`} className="link-underline">
              {site.email}
            </a>
          </p>
          <div className="mt-8 flex gap-3 flex-wrap">
            <Link href="/faqs" className="btn">read the faqs</Link>
            <Link href="/privacy" className="btn btn-ghost">privacy policy</Link>
          </div>
        </section>
      </div>
    </main>
  );
}