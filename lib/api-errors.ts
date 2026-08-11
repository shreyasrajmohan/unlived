import { NextResponse } from "next/server";

function messageFrom(error: unknown) {
  if (error instanceof Error) return error.message;
  return String(error);
}

export function isDatabaseConnectionError(error: unknown) {
  const message = messageFrom(error).toLowerCase();
  const cause = error instanceof Error && error.cause ? messageFrom(error.cause).toLowerCase() : "";

  return [message, cause].some((value) =>
    ["fetch failed", "enotfound", "econnreset", "etimedout", "network", "database"].some((needle) =>
      value.includes(needle)
    )
  );
}

export function databaseUnavailable() {
  return NextResponse.json(
    {
      error:
        "the database is temporarily unreachable. please check your internet connection and try again.",
    },
    { status: 503 }
  );
}
