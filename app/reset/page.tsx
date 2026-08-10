import { Suspense } from "react";
import ResetClient from "./reset-client";

export const metadata = {
  title: "set a new password",
  description: "set a new password for your unlived account.",
  robots: { index: false, follow: false },
};

export default function ResetPage() {
  return (
    <main className="h-screen w-screen flex items-center justify-center px-6 overflow-hidden">
      <Suspense fallback={<div className="opacity-40">loading…</div>}>
        <ResetClient />
      </Suspense>
    </main>
  );
}