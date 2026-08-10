import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { issueResetToken } from "@/lib/reset";
import { sendPasswordReset } from "@/lib/mail";

const schema = z.object({ email: z.string().min(1) });

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "missing email" }, { status: 400 });
  }
  const email = parsed.data.email.trim().toLowerCase();

  /* always respond the same way to avoid leaking which emails are registered */
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  const user = rows[0];

  if (user) {
    const token = await issueResetToken(user.id);
    const base = process.env.APP_URL ?? new URL(req.url).origin;
    const url = `${base}/reset?token=${encodeURIComponent(token)}`;
    await sendPasswordReset({ to: user.email, username: user.username, resetUrl: url });
  }

  return NextResponse.json({ ok: true });
}
