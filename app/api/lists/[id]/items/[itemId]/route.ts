import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { items, lists } from "@/db/schema";
import { getSessionUser } from "@/lib/session";

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  completed: z.boolean().optional(),
});

type Ctx = { params: Promise<{ id: string; itemId: string }> };

async function assertOwned(listId: string, userId: string) {
  const rows = await db
    .select({ id: lists.id })
    .from(lists)
    .where(and(eq(lists.id, listId), eq(lists.userId, userId)))
    .limit(1);
  return rows.length > 0;
}

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id, itemId } = await ctx.params;
  if (!(await assertOwned(id, user.id))) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const update: Partial<typeof items.$inferInsert> = {};
  if (parsed.data.title) update.title = parsed.data.title.trim();
  if (typeof parsed.data.completed === "boolean") {
    update.completed = parsed.data.completed;
    update.completedAt = parsed.data.completed ? new Date() : null;
  }
  await db
    .update(items)
    .set(update)
    .where(and(eq(items.id, itemId), eq(items.listId, id)));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id, itemId } = await ctx.params;
  if (!(await assertOwned(id, user.id))) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  await db
    .delete(items)
    .where(and(eq(items.id, itemId), eq(items.listId, id)));
  return NextResponse.json({ ok: true });
}
