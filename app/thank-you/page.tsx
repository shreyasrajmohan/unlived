import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata = {
  title: "you're in",
  description: "your unlived account is ready — here's what to do next.",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <main className="h-screen w-screen flex items-center justify-center px-8">
      <div className="max-w-xl text-center">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "you're in" }]} />
        <p className="caps opacity-60 mb-4">welcome</p>
        <h1 className="text-5xl md:text-7xl font-light leading-tight text-balance">
          you're in.
          <br />
          <span className="italic text-rust">now begin.</span>
        </h1>
        <p className="mt-6 opacity-70 max-w-md mx-auto text-pretty">
          your account is ready and your dashboard is open. start with one list. one item. one small promise to yourself.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/dashboard" className="btn btn-solid">
            open my dashboard
          </Link>
          <Link href="/" className="btn btn-ghost">
            back to home
          </Link>
        </div>
        <p className="mt-12 text-xs opacity-50">
          reply to your welcome email anytime — we read every message.
        </p>
      </div>
    </main>
  );
}