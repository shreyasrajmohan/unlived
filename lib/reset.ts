import { randomBytes, createHash } from "node:crypto";
import { and, eq, isNull, gt } from "drizzle-orm";
import { db } from "@/db";
import { passwordResets } from "@/db/schema";

const TOKEN_TTL_MIN = 60;

export type ResetToken = { raw: string; hash: string };

function gen(): ResetToken {
  const raw = randomBytes(32).toString("base64url");
  return { raw, hash: createHash("sha256").update(raw).digest("hex") };
}

export async function issueResetToken(userId: string): Promise<string> {
  const { raw, hash } = gen();
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MIN * 60 * 1000);
  await db.insert(passwordResets).values({ userId, tokenHash: hash, expiresAt });
  return raw;
}

export async function consumeResetToken(raw: string): Promise<string | null> {
  const hash = createHash("sha256").update(raw).digest("hex");
  const now = new Date();
  const rows = await db
    .select()
    .from(passwordResets)
    .where(
      and(
        eq(passwordResets.tokenHash, hash),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, now)
      )
    )
    .limit(1);
  const hit = rows[0];
  if (!hit) return null;
  await db
    .update(passwordResets)
    .set({ usedAt: now })
    .where(eq(passwordResets.id, hit.id));
  return hit.userId;
}
