import type { Metadata } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { pageMeta } from "@/lib/page-meta";
import { project } from "@/lib/project";
import { MapWorker } from "@/site/map-worker";
import "@/styles/globals.css";

const text = Overpass({ subsets: ["latin"], variable: "--overpass" });
const code = Overpass_Mono({
  subsets: ["latin"],
  variable: "--overpass-mono",
  preload: false,
});

const home = `${project.name}: ${project.tagline}`;

export const metadata: Metadata = {
  ...pageMeta(
    home,
    "Map components for React that you own: pins, paths, arcs, clusters, shapes and ten finished map pages. No API key.",
  ),
  metadataBase: new URL(project.siteUrl),
  title: { default: home, template: `%s | ${project.name}` },
  authors: [project.author],
  icons: "/icon.svg",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${text.variable} ${code.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <MapWorker />
        <ThemeProvider attribute="class" disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
