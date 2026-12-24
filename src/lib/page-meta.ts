import type { Metadata } from "next";

import { project } from "./project";

/** Title, description and share card for one page. */
export function pageMeta(title: string, description: string): Metadata {
  const shared = {
    title,
    description,
    images: [{ url: "/share.png", width: 1200, height: 630 }],
  };
  return {
    title,
    description,
    alternates: { canonical: "./" },
    openGraph: {
      ...shared,
      type: "website",
      siteName: project.name,
      url: "./",
    },
    twitter: { ...shared, card: "summary_large_image" },
  };
}
