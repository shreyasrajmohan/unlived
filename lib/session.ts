import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { and, eq, gt, lt } from "drizzle-orm";

const COOKIE = "unlived_session";
const SESSION_TTL_DAYS = 60;
const SESSION_RENEWAL_DAYS = 30;

export type SessionUser = {
  id: string;
  username: string;
  email: string;
};

function newOpaqueToken(): { token: string; id: string } {
  const raw = randomBytes(32);
  const id = raw.toString("base64url");
  return { token: id, id };
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function startSession(userId: string): Promise<string> {
  const { token } = newOpaqueToken();
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  );
  await db.insert(sessions).values({
    id: hashToken(token),
    userId,
    expiresAt,
  });
  const c = await cookies();
  c.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
  return token;
}

export async function endSession(): Promise<void> {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) {
    await db.delete(sessions).where(eq(sessions.id, hashToken(t)));
  }
  c.delete(COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (!t) return null;
  const id = hashToken(t);
  const now = new Date();
  const rows = await db
    .select({
      sessionId: sessions.id,
      userId: sessions.userId,
      expiresAt: sessions.expiresAt,
      username: users.username,
      email: users.email,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, id), gt(sessions.expiresAt, now)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  /* sliding renewal — extend if user is active */
  const half = new Date(
    now.getTime() + SESSION_RENEWAL_DAYS * 24 * 60 * 60 * 1000
  );
  if (row.expiresAt < half) {
    const newExp = new Date(
      now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
    );
    await db
      .update(sessions)
      .set({ expiresAt: newExp })
      .where(eq(sessions.id, id));
    c.set(COOKIE, t, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
    });
  }
  return { id: row.userId, username: row.username, email: row.email };
}

/* housekeeping — runs infrequently on protected pages */
export async function sweepExpired() {
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
}
