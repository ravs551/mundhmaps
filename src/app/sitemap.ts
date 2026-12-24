import type { MetadataRoute } from "next";

import { project } from "@/lib/project";
import { showcase } from "@/showcase";
import { allDocs } from "@/site/docs/library";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/pages",
    "/about",
    "/support",
    ...allDocs().map(({ href }) => href),
    ...showcase.map(({ slug }) => `/pages/${slug}`),
  ].map((href) => ({ url: project.siteUrl + href }));
}
