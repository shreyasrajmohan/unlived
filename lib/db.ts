import argon2 from "argon2";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

/* argon2id — server-side hashing. tuned for ~50ms. */
const OPTS: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
};

export async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, OPTS);
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

export type Identity =
  | { kind: "email"; value: string }
  | { kind: "username"; value: string };

export async function findUserByIdentity(identity: Identity) {
  if (identity.kind === "email") {
    return db
      .select()
      .from(users)
      .where(eq(users.email, identity.value.toLowerCase()))
      .limit(1)
      .then((r) => r[0] ?? null);
  }
  return db
    .select()
    .from(users)
    .where(eq(users.username, identity.value.toLowerCase()))
    .limit(1)
    .then((r) => r[0] ?? null);
}

export async function getUserById(id: string) {
  return db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1)
    .then((r) => r[0] ?? null);
}
