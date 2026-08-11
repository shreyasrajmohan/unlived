import { redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProfileSettingsClient } from "@/components/profile-settings-client";
import { getSessionUser } from "@/lib/session";

export const metadata = {
  title: "profile settings",
  description: "update your personal email or permanently delete your unlived account.",
};

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?from=settings");

  return (
    <main className="h-screen w-screen overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-24 pb-16">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "dashboard", href: "/dashboard" }, { label: "settings" }]} />
        <header className="mt-8 mb-12">
          <p className="caps opacity-60 mb-3">your profile</p>
          <h1 className="text-4xl md:text-6xl font-light">settings, quietly.</h1>
          <p className="mt-4 opacity-70">manage the details that belong only to you.</p>
        </header>
        <ProfileSettingsClient email={user.email} />
      </div>
    </main>
  );
}
