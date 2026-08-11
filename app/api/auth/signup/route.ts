import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/db";
import { checkEmail, checkUsername } from "@/lib/email-allowlist";
import { checkPassword } from "@/lib/password";
import { startSession } from "@/lib/session";
import { databaseUnavailable, isDatabaseConnectionError } from "@/lib/api-errors";

const schema = z.object({
  username: z.string().min(1),
  email: z.string().min(1),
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
  const username = parsed.data.username.trim();
  const email = parsed.data.email.trim();
  const password = parsed.data.password;

  const u = checkUsername(username);
  if (!u.ok) return NextResponse.json({ error: u.reason }, { status: 400 });
  const e = checkEmail(email);
  if (!e.ok) return NextResponse.json({ error: e.reason }, { status: 400 });
  const p = checkPassword(password);
  if (!p.ok) {
    return NextResponse.json(
      { error: "password does not meet security requirements", rules: p.rules },
      { status: 400 }
    );
  }

  try {
    const exists = await db
      .select({ id: users.id })
      .from(users)
      .where(or(eq(users.username, username.toLowerCase()), eq(users.email, email.toLowerCase())))
      .limit(1);
    if (exists.length) {
      return NextResponse.json(
        { error: "username or email is already in use" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const [row] = await db
      .insert(users)
      .values({
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        passwordHash,
      })
      .returning({ id: users.id });

    await startSession(row.id);
    return NextResponse.json({ ok: true, redirect: "/dashboard?welcome=1" });
  } catch (error) {
    if (isDatabaseConnectionError(error)) return databaseUnavailable();
    throw error;
  }
}
