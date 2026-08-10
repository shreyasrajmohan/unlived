import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/lib/site";
import { Breadcrumbs } from "@/components/breadcrumbs";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const c = site.caseStudies.find((s) => s.slug === slug);
  if (!c) return { title: "case study" };
  return {
    title: c.title,
    description: c.summary,
    alternates: { canonical: `/case-studies/${slug}` },
  };
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const c = site.caseStudies.find((s) => s.slug === slug);
  if (!c) notFound();
  return (
    <main className="min-h-screen w-screen overflow-y-auto">
      <article className="max-w-3xl mx-auto px-6 md:px-10 pt-24 pb-24">
        <Breadcrumbs
          items={[
            { label: "home", href: "/" },
            { label: "case studies", href: "/case-studies" },
            { label: c.title },
          ]}
        />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-4">case study</p>
          <h1 className="text-4xl md:text-6xl font-light text-balance">{c.title}</h1>
          <p className="mt-6 opacity-70 text-lg leading-relaxed">{c.summary}</p>
        </header>

        <div className="prose space-y-6 opacity-80 leading-relaxed">
          <p>
            the user joined unlived to replace an old spreadsheet. they had tried three other apps and given up on each within a month — usually because the apps felt like work, not a notebook.
          </p>
          <p>
            on unlived they made a single list with a clear, honest title. they added items as they thought of them — small ones, big ones, in-between ones — and crossed them off as they came up, not on a schedule.
          </p>
          <p>
            after a few months, the list had drifted from a wishlist to a record. that was the moment the app started to feel like something worth keeping.
          </p>
        </div>

        <Link href="/case-studies" className="btn mt-12">
          ← all case studies
        </Link>
      </article>
    </main>
  );
}