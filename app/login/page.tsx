import { Suspense } from "react";
import { AuthPanel } from "@/components/auth-panel";

export const metadata = {
  title: "sign in",
  description: "sign in to your unlived bucket-list account — or create one.",
};

export default function LoginPage() {
  return (
    <main className="h-screen w-screen flex items-center justify-center px-6 overflow-hidden">
      <Suspense fallback={<div className="opacity-40">loading…</div>}>
        <AuthPanel />
      </Suspense>
    </main>
  );
}
