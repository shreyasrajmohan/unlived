import { NextResponse } from "next/server";
import { z } from "zod";
import { findUserByIdentity, verifyPassword } from "@/lib/db";
import { startSession } from "@/lib/session";
import { databaseUnavailable, isDatabaseConnectionError } from "@/lib/api-errors";

const schema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(1),
});

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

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

  try {
    const id = parsed.data.identifier.trim();
    const user = await findUserByIdentity(
      isEmail(id) ? { kind: "email", value: id } : { kind: "username", value: id }
    );
    if (!user) {
      return NextResponse.json({ error: "incorrect username or password" }, { status: 401 });
    }
    const ok = await verifyPassword(user.passwordHash, parsed.data.password);
    if (!ok) {
      return NextResponse.json({ error: "incorrect username or password" }, { status: 401 });
    }
    await startSession(user.id);
    return NextResponse.json({ ok: true, redirect: "/dashboard" });
  } catch (error) {
    if (isDatabaseConnectionError(error)) return databaseUnavailable();
    throw error;
  }
}
