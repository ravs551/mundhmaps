import type { MetadataRoute } from "next";

import { project } from "@/lib/project";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/view/" },
    sitemap: `${project.siteUrl}/sitemap.xml`,
  };
}
