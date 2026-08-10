import { redirect } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { lists, items } from "@/db/schema";
import { getSessionUser, sweepExpired } from "@/lib/session";
import { DashboardClient } from "@/components/dashboard-client";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata = {
  title: "dashboard",
  description: "your bucket lists — create, edit, and cross items off.",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; reset?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?from=dashboard");
  /* housekeeping — keep sessions tidy */
  sweepExpired().catch(() => undefined);

  const sp = await searchParams;

  const userLists = await db
    .select()
    .from(lists)
    .where(eq(lists.userId, user.id))
    .orderBy(desc(lists.createdAt));

  /* attach item counts */
  const counts: Record<string, { total: number; done: number }> = {};
  for (const l of userLists) {
    const rows = await db
      .select({ id: items.id, completed: items.completed })
      .from(items)
      .where(eq(items.listId, l.id));
    counts[l.id] = {
      total: rows.length,
      done: rows.filter((r) => r.completed).length,
    };
  }

  return (
    <main className="h-screen w-screen overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-24 pb-16">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "dashboard" }]} />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-3">your space</p>
          <h1 className="text-4xl md:text-6xl font-light text-balance">
            welcome, <span className="italic">{user.username}</span>.
          </h1>
          {sp.welcome && (
            <p className="mt-4 opacity-70">
              your account is ready. start your first list below.
            </p>
          )}
          {sp.reset && (
            <p className="mt-4 opacity-70">
              password updated. you're signed in.
            </p>
          )}
        </header>

        <DashboardClient
          initial={userLists.map((l) => ({
            id: l.id,
            title: l.title,
            theme: l.theme,
            createdAt: l.createdAt.toISOString(),
            counts: counts[l.id],
          }))}
        />
      </div>
    </main>
  );
}
