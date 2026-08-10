import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/db";
import { checkPassword } from "@/lib/password";
import { consumeResetToken } from "@/lib/reset";
import { startSession } from "@/lib/session";

const schema = z.object({
  token: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const p = checkPassword(parsed.data.password);
  if (!p.ok) {
    return NextResponse.json(
      { error: "password does not meet security requirements", rules: p.rules },
      { status: 400 }
    );
  }

  const userId = await consumeResetToken(parsed.data.token);
  if (!userId) {
    return NextResponse.json(
      { error: "this reset link is invalid or has expired" },
      { status: 400 }
    );
  }
  const passwordHash = await hashPassword(parsed.data.password);
  await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.id, userId));
  await startSession(userId);
  return NextResponse.json({ ok: true, redirect: "/dashboard?reset=1" });
}
