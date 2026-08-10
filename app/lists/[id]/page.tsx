import { redirect, notFound } from "next/navigation";
import { and, eq, asc } from "drizzle-orm";
import { db } from "@/db";
import { lists, items } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { ListClient } from "@/components/list-client";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { THEMES } from "@/lib/themes";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return { title: "list" };
  const rows = await db
    .select()
    .from(lists)
    .where(and(eq(lists.id, id), eq(lists.userId, user.id)))
    .limit(1);
  if (!rows[0]) return { title: "list" };
  return {
    title: rows[0].title,
    description: `your bucket list "${rows[0].title}" on unlived.`,
  };
}

export default async function ListPage({ params }: Params) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const rows = await db
    .select()
    .from(lists)
    .where(and(eq(lists.id, id), eq(lists.userId, user.id)))
    .limit(1);
  const list = rows[0];
  if (!list) notFound();

  const listItems = await db
    .select()
    .from(items)
    .where(eq(items.listId, list.id))
    .orderBy(asc(items.position), asc(items.createdAt));

  return (
    <main className="min-h-screen w-screen overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-24 pb-24">
        <Breadcrumbs
          items={[
            { label: "home", href: "/" },
            { label: "dashboard", href: "/dashboard" },
            { label: list.title },
          ]}
        />
        <ListClient
          list={{
            id: list.id,
            title: list.title,
            theme: list.theme as keyof typeof THEMES,
          }}
          initialItems={listItems.map((it) => ({
            id: it.id,
            title: it.title,
            completed: it.completed,
            createdAt: it.createdAt.toISOString(),
          }))}
        />
      </div>
    </main>
  );
}