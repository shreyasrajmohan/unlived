import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { site } from "@/lib/site";

export const metadata = {
  title: "faqs",
  description: "frequently asked questions about unlived.",
  alternates: { canonical: "/faqs" },
};

export default function FaqsPage() {
  return (
    <main className="min-h-screen w-screen overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-24 pb-24">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "faqs" }]} />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-4">questions</p>
          <h1 className="text-4xl md:text-6xl font-light text-balance">five answers, plainly.</h1>
        </header>

        <dl className="space-y-10">
          {site.faqs.map((f, i) => (
            <div key={i} className="border-b border-ink/10 pb-6">
              <dt className="text-xl font-light mb-3">{f.q}</dt>
              <dd className="opacity-70 leading-relaxed">{f.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-16 opacity-70">
          still curious?{" "}
          <Link href="/about#contact" className="link-underline">
            ask us anything
          </Link>
          .
        </p>
      </div>
    </main>
  );
}