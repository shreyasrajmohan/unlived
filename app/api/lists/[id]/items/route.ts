import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { items, lists } from "@/db/schema";
import { getSessionUser } from "@/lib/session";

const schema = z.object({ title: z.string().min(1).max(200) });

type Ctx = { params: Promise<{ id: string }> };

async function assertOwned(listId: string, userId: string) {
  const rows = await db
    .select({ id: lists.id })
    .from(lists)
    .where(and(eq(lists.id, listId), eq(lists.userId, userId)))
    .limit(1);
  return rows.length > 0;
}

export async function POST(req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!(await assertOwned(id, user.id))) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const [row] = await db
    .insert(items)
    .values({ listId: id, title: parsed.data.title.trim() })
    .returning();
  return NextResponse.json(row);
}
