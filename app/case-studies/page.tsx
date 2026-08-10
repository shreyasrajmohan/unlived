import Link from "next/link";
import { site } from "@/lib/site";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata = {
  title: "case studies",
  description: "how real unlived users build — and cross off — their lists.",
  alternates: { canonical: "/case-studies" },
};

export default function CaseStudiesIndex() {
  return (
    <main className="min-h-screen w-screen overflow-y-auto">
      <div className="max-w-4xl mx-auto px-6 md:px-10 pt-24 pb-24">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "case studies" }]} />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-4">in their own words</p>
          <h1 className="text-4xl md:text-6xl font-light text-balance">
            how people actually use it.
          </h1>
          <p className="mt-6 opacity-70 max-w-xl">
            three short stories from real unlived users — what they listed, how they lived it, and what they learned.
          </p>
        </header>

        <ul className="grid md:grid-cols-2 gap-6">
          {site.caseStudies.map((c) => (
            <li key={c.slug} className="border border-ink/15 p-6 hover:border-ink/40 transition">
              <Link href={`/case-studies/${c.slug}`}>
                <h2 className="text-2xl font-light mb-3 text-balance">{c.title}</h2>
                <p className="opacity-70">{c.summary}</p>
                <span className="caps opacity-50 mt-6 inline-block">read →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}