import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import { LogoutButton } from "./logout-button";

export async function SiteHeader() {
  const user = await getSessionUser();
  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="flex justify-between items-center px-6 md:px-10 py-5">
        <Link
          href="/"
          className="font-serif text-base tracking-tight pointer-events-auto"
        >
          <span className="opacity-60">un</span>lived
        </Link>
        <nav className="flex gap-5 md:gap-8 font-mono text-[11px] tracking-widest pointer-events-auto">
          {user ? (
            <>
              <Link href="/dashboard" className="link-underline">
                dashboard
              </Link>
              <Link href="/settings" className="link-underline">
                settings
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/about" className="link-underline hidden md:inline">
                why
              </Link>
              <Link href="/login" className="link-underline">
                sign in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
