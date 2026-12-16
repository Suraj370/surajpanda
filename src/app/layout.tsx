import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { CommandPalette } from "@/components/command-palette";
import { FooterStrip } from "@/components/footer-strip";
import { SiteNav } from "@/components/site-nav";
import { site } from "@/lib/site";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const title = "Suraj Panda — Backend, distributed systems & AI safety";
const description =
  "Resilient systems and interfaces that feel physical: deterministic state, safe tool execution for LLMs, and low-overhead infrastructure in Go, TypeScript and Python.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s · Suraj Panda" },
  description,
  openGraph: { title, description, url: "/", siteName: "Suraj Panda", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-line focus:bg-bg focus:px-3 focus:py-2 focus:text-sm"
        >
          Skip to content
        </a>
        <SiteNav />
        <main id="content" className="mx-auto max-w-5xl border-x border-line">
          {children}
        </main>
        <FooterStrip />
        <CommandPalette />
        <Analytics />
      </body>
    </html>
  );
}
