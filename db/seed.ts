import "dotenv/config";
import { db } from "./index";
import { users, lists, items } from "./schema";
import { hashPassword } from "../lib/db";
import { eq } from "drizzle-orm";

async function main() {
  console.log("seeding…");

  const email = "demo@unlived.app";
  const username = "demo";
  const passwordHash = await hashPassword("demonstration-not-real");

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  let userId: string;
  if (existing.length) {
    userId = existing[0].id;
    console.log("demo user already exists — skipping insert");
  } else {
    const [row] = await db
      .insert(users)
      .values({ username, email, passwordHash })
      .returning({ id: users.id });
    userId = row.id;
    console.log("created demo user:", email);
  }

  const haveLists = await db.select({ id: lists.id }).from(lists).where(eq(lists.userId, userId));
  if (haveLists.length === 0) {
    const [list] = await db
      .insert(lists)
      .values({ userId, title: "places to sit quietly", theme: "clay" })
      .returning({ id: lists.id });
    await db.insert(items).values([
      { listId: list.id, title: "a temple in kyoto at dawn" },
      { listId: list.id, title: "a library at dusk in a city i haven't been to" },
      { listId: list.id, title: "a long bench overlooking water — anywhere" },
      { listId: list.id, title: "the kind of cafe with one good window seat" },
    ]);
    console.log("seeded demo list + 4 items");
  } else {
    console.log("demo lists already exist — skipping");
  }

  console.log("done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});