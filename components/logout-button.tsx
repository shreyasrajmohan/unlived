"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        start(async () => {
          await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
          router.refresh();
          router.push("/");
        });
      }}
      className="link-underline disabled:opacity-40"
    >
      {pending ? "…" : "sign out"}
    </button>
  );
}
