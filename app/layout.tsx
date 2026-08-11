import type { Metadata, Viewport } from "next";
import { Fraunces, Fragment_Mono, Inter_Tight } from "next/font/google";
import "./globals.css";
import { Cursor } from "@/components/cursor";
import { SiteHeader } from "@/components/site-header";
import { StickyMobileCta } from "@/components/sticky-mobile-cta";
import ThemeToggle from "@/components/theme-toggle";
import { Ga4 } from "@/components/ga4";
import { LocalSchema } from "@/components/local-schema";
import { site } from "@/lib/site";

const serif = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-serif",
  display: "swap",
});
const mono = Fragment_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});
const sans = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "bucket list",
    "personal goals",
    "life goals",
    "minimal app",
    "private journal",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: site.url,
    images: [{ url: "/og/default.svg", width: 1200, height: 630, alt: site.name }],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ["/og/default.svg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg" },
  alternates: { canonical: site.url },
};

export const viewport: Viewport = {
  themeColor: "#f4f0e8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable} ${sans.variable}`}>
      <body>
        {/* inline script applies saved theme before hydration to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: `(() => {
          try {
            const t = localStorage.getItem('theme');
            if (t === 'dark') document.documentElement.classList.add('dark');
            else if (t === 'light') document.documentElement.classList.remove('dark');
            else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
          } catch (e) {}
        })()` }} />
        <Cursor />
        <SiteHeader />
        {children}
        <StickyMobileCta />
        <ThemeToggle />
        <Ga4 />
        <LocalSchema />
      </body>
    </html>
  );
}
