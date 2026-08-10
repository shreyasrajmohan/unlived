import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { lists } from "@/db/schema";
import { getSessionUser } from "@/lib/session";

const THEMES = ["bone", "clay", "moss", "rust", "dust", "ink"] as const;

const schema = z.object({
  title: z.string().min(1).max(120),
  theme: z.enum(THEMES).optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const rows = await db
    .select()
    .from(lists)
    .where(eq(lists.userId, user.id))
    .orderBy(desc(lists.createdAt));
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const pos = await db
    .select({ p: sql<number>`coalesce(max(${lists.position}),0)` })
    .from(lists)
    .where(eq(lists.userId, user.id));
  const [row] = await db
    .insert(lists)
    .values({
      userId: user.id,
      title: parsed.data.title.trim(),
      theme: parsed.data.theme ?? "bone",
      position: (pos[0]?.p ?? 0) + 1,
    })
    .returning({ id: lists.id });
  return NextResponse.json(row);
}
