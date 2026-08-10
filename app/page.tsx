import { Suspense } from "react";
import { LandingTrack } from "@/components/landing-track";

export const metadata = {
  title: "unlived — a quiet space for everything you have not yet lived",
  description:
    "unlived is a private, minimal home for your bucket lists — built for personal use, with quiet matte colors and a custom cursor.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <main className="h-screen w-screen overflow-hidden">
      <Suspense fallback={<div className="p-10 opacity-50">loading…</div>}>
        <LandingTrack />
      </Suspense>
    </main>
  );
}
