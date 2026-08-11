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
    <main className="h-screen w-screen overflow-hidden flex items-center">
      <div className="w-full max-w-4xl mx-auto px-6 md:px-10 py-8">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "faqs" }]} />
        <header className="mt-6 mb-8">
          <p className="caps opacity-60 mb-3">questions</p>
          <h1 className="text-3xl md:text-5xl font-light text-balance">five answers, plainly.</h1>
        </header>

        <dl className="space-y-4 md:space-y-5">
          {site.faqs.map((f, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-[minmax(12rem,0.8fr)_minmax(0,1.7fr)] md:gap-8 border-b border-ink/10 pb-4">
              <dt className="text-base md:text-lg font-light leading-snug">{f.q}</dt>
              <dd className="text-sm md:text-base opacity-70 leading-relaxed">{f.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 opacity-70">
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
