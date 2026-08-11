import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { checkEmail } from "@/lib/email-allowlist";
import { getUserById, verifyPassword } from "@/lib/db";
import { endSession, getSessionUser } from "@/lib/session";

const emailSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

const deleteSchema = z.object({
  password: z.string().min(1),
  confirmation: z.literal("delete my account"),
});

export async function PATCH(req: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return NextResponse.json({ error: "sign in required" }, { status: 401 });

  const parsed = emailSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "enter your new email and current password" }, { status: 400 });

  const email = parsed.data.email.trim().toLowerCase();
  const emailCheck = checkEmail(email);
  if (!emailCheck.ok) return NextResponse.json({ error: emailCheck.reason }, { status: 400 });

  const user = await getUserById(sessionUser.id);
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
    return NextResponse.json({ error: "current password is incorrect" }, { status: 401 });
  }
  if (email === user.email) return NextResponse.json({ ok: true, email });

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) return NextResponse.json({ error: "that email is already in use" }, { status: 409 });

  await db.update(users).set({ email }).where(eq(users.id, user.id));
  return NextResponse.json({ ok: true, email });
}

export async function DELETE(req: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return NextResponse.json({ error: "sign in required" }, { status: 401 });

  const parsed = deleteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "type the confirmation exactly and enter your password" }, { status: 400 });

  const user = await getUserById(sessionUser.id);
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
    return NextResponse.json({ error: "current password is incorrect" }, { status: 401 });
  }

  await db.delete(users).where(eq(users.id, user.id));
  await endSession();
  return NextResponse.json({ ok: true });
}
