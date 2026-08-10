import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  const now = new Date();
  const staticRoutes = [
    "",
    "/about",
    "/login",
    "/faqs",
    "/privacy",
    "/thank-you",
    "/case-studies",
  ];
  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${base}${r}`,
    lastModified: now,
    changeFrequency: r === "" ? "weekly" : "monthly",
    priority: r === "" ? 1 : r === "/login" ? 0.9 : 0.7,
  }));
  for (const c of site.caseStudies) {
    entries.push({
      url: `${base}/case-studies/${c.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  return entries;
}