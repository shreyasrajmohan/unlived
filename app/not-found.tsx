import Link from "next/link";

export const metadata = {
  title: "not found",
  description: "the page you were looking for doesn't exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="h-screen w-screen flex items-center justify-center px-8">
      <div className="max-w-xl text-center">
        <p className="caps opacity-60 mb-4">404</p>
        <h1 className="text-5xl md:text-7xl font-light leading-tight text-balance">
          this page <span className="italic text-rust">hasn't been lived yet.</span>
        </h1>
        <p className="mt-6 opacity-70 max-w-md mx-auto text-pretty">
          the link is broken, or the page was renamed. either way — here's a way back.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/" className="btn btn-solid">
            back home
          </Link>
          <Link href="/dashboard" className="btn btn-ghost">
            my dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}