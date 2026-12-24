import Link from "next/link";

import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
import { project } from "@/lib/project";
import { showcase } from "@/showcase";
import { SitePage } from "@/site/chrome/site-page";
import { TitleBand } from "@/site/chrome/title-band";

export const metadata = pageMeta(
  "About",
  "Who makes Mundh Maps, and why so many of its maps show the Fraser Valley.",
);

const { author, studio } = project;
const titleOf = (slug: string) =>
  showcase.find((page) => page.slug === slug)!.title;

const local = [
  {
    slug: "service-area",
    text: "Rings around a shop in Abbotsford, with a travel fee for each. The question every trade gets on the phone.",
  },
  {
    slug: "crew-day",
    text: "One van and a day's list of jobs, on real Abbotsford roads.",
  },
  {
    slug: "trail-guide",
    text: "The Abby Grind up Sumas Mountain, with every metre of the climb.",
  },
  {
    slug: "ferry-crossings",
    text: "The boats between the mainland and the islands, on their real lines.",
  },
];

export default function AboutPage() {
  return (
    <SitePage>
      <TitleBand
        title="Made in the Fraser Valley"
        intro={`Mundh Maps is made by ${author.name} at ${studio.name}, a web and software studio in Abbotsford, British Columbia.`}
      />

      <div className="shell space-y-16 py-14 md:space-y-20 md:py-20">
        <section className="max-w-2xl space-y-4 text-lg leading-relaxed">
          <h2 className={headingClass}>Why maps</h2>
          <p>
            The businesses we build for go to their customers: cleaners,
            detailers, septic crews. Their websites have to answer two questions
            first. Do you come out here, and what does it cost?
          </p>
          <p>
            A map answers both at a glance. It should also look like the rest of
            the site, cost nothing to run and belong to the business. That is
            what this kit is for.
          </p>
        </section>

        <section>
          <h2 className={headingClass}>Drawn from around here</h2>
          <ul className="mt-6 grid gap-x-12 gap-y-7 md:grid-cols-2">
            {local.map(({ slug, text }) => (
              <li key={slug} className="border-t pt-4">
                <Link
                  href={`/pages/${slug}`}
                  className="text-xl font-extrabold tracking-tight underline-offset-4 hover:underline"
                >
                  {titleOf(slug)}
                </Link>
                <p className="text-muted-foreground mt-1.5 leading-relaxed text-pretty">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-mint rounded-2xl p-6 md:p-12">
          <h2 className={headingClass}>Need one for your business?</h2>
          <p className="mt-2 max-w-2xl text-lg leading-snug">
            {studio.name} builds maps, websites and booking tools for local
            businesses, in English, Punjabi and Hindi.
          </p>
          <Button asChild size="lg" className="mt-6">
            <a href={`${studio.url}/contact`}>Ask for a quote</a>
          </Button>
        </section>
      </div>
    </SitePage>
  );
}

const headingClass = "text-3xl font-extrabold tracking-tight";
