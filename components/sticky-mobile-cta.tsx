import Link from "next/link";

/**
 * Sticky mobile CTA — visible only on small screens, fixed to the bottom.
 * Directs to the signup panel when not logged in.
 */
export function StickyMobileCta() {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-50 pointer-events-none">
      <div className="px-4 pb-4 pt-8 bg-gradient-to-t from-bone via-bone/95 to-transparent">
        <Link
          href="/login?mode=signup"
          className="pointer-events-auto btn btn-solid w-full"
        >
          start your first list
        </Link>
      </div>
    </div>
  );
}
