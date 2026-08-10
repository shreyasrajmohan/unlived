import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { lists } from "@/db/schema";
import { getSessionUser } from "@/lib/session";

const schema = z.object({
  title: z.string().min(1).max(120).optional(),
  theme: z.enum(["bone", "clay", "moss", "rust", "dust", "ink"]).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const rows = await db
    .select()
    .from(lists)
    .where(and(eq(lists.id, id), eq(lists.userId, user.id)))
    .limit(1);
  if (!rows[0]) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const exists = await db
    .select({ id: lists.id })
    .from(lists)
    .where(and(eq(lists.id, id), eq(lists.userId, user.id)))
    .limit(1);
  if (!exists.length) return NextResponse.json({ error: "not found" }, { status: 404 });

  const update: Partial<typeof lists.$inferInsert> = {};
  if (parsed.data.title) update.title = parsed.data.title.trim();
  if (parsed.data.theme) update.theme = parsed.data.theme;
  await db.update(lists).set(update).where(eq(lists.id, id));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  await db
    .delete(lists)
    .where(and(eq(lists.id, id), eq(lists.userId, user.id)));
  return NextResponse.json({ ok: true });
}
