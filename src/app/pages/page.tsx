import Link from "next/link";

import { pageMeta } from "@/lib/page-meta";
import { showcase } from "@/showcase";
import { SitePage } from "@/site/chrome/site-page";
import { TitleBand } from "@/site/chrome/title-band";
import { PageShot } from "@/site/page-shot";

export const metadata = pageMeta(
  "Map pages",
  "Ten finished map pages for React: service areas, day routes, shop finders, live earthquakes and more. Add one with a command.",
);

export default function Pages() {
  const [first, ...rest] = showcase;
  return (
    <SitePage>
      <TitleBand
        title="Map pages"
        intro="Finished pages you can open, try and copy into your app. Each one is a file or two, with data you can swap."
      />
      <div className="shell grid gap-x-8 gap-y-12 py-12 md:grid-cols-2 md:py-16 xl:grid-cols-3">
        <Entry {...first} wide />
        {rest.map((page) => (
          <Entry key={page.slug} {...page} />
        ))}
      </div>
    </SitePage>
  );
}

function Entry({
  slug,
  title,
  summary,
  wide = false,
}: {
  slug: string;
  title: string;
  summary: string;
  wide?: boolean;
}) {
  return (
    <Link
      href={`/pages/${slug}`}
      className={`group focus-visible:ring-ring rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-offset-4 ${wide ? "md:col-span-2 md:row-span-2" : ""}`}
    >
      <PageShot
        slug={slug}
        sizes={
          wide
            ? "(min-width: 768px) 60vw, 100vw"
            : "(min-width: 1280px) 30vw, (min-width: 768px) 50vw, 100vw"
        }
        className="group-hover:border-primary transition-colors"
      />
      <h2 className="group-hover:text-primary mt-3.5 text-xl font-extrabold tracking-tight transition-colors">
        {title}
      </h2>
      <p className="text-muted-foreground">{summary}</p>
    </Link>
  );
}
