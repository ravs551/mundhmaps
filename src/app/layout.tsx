import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { pageMeta } from "@/lib/page-meta";
import { project } from "@/lib/project";
import { MapWorker } from "@/site/map-worker";
import "@/styles/globals.css";

const text = localFont({
  src: "../../node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--overpass",
});
const code = localFont({
  src: "../../node_modules/@fontsource-variable/overpass-mono/files/overpass-mono-latin-wght-normal.woff2",
  weight: "300 700",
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
