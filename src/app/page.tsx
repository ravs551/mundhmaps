import Link from "next/link";

import { Button } from "@/components/ui/button";
import { addCommand, project } from "@/lib/project";
import { SitePage } from "@/site/chrome/site-page";
import { CopyButton } from "@/site/code/copy-button";
import { Hero } from "@/site/home/hero";
import { heroCode } from "@/site/home/hero-code";
import { PageIndex } from "@/site/home/page-index";

const heading =
  "text-3xl font-extrabold tracking-tight text-balance md:text-4xl";

export default async function Home() {
  return (
    <SitePage>
      <Hero code={await heroCode()}>
        <h1 className="text-4xl leading-[1.04] font-extrabold tracking-tight text-balance md:text-5xl">
          {project.tagline}
        </h1>
        <p className="text-muted-foreground mt-4 text-lg leading-snug">
          Map components for React. Add them with one command, and the code is
          yours to change.
        </p>
        <CopyButton
          text={addCommand("map")}
          what="install command"
          className="bg-code mt-6 w-full border px-4 py-3 text-left font-mono text-[0.8125rem]"
        >
          <span className="min-w-0 flex-1 wrap-anywhere">
            {addCommand("map")}
          </span>
        </CopyButton>
        <div className="mt-3 flex gap-3">
          <Button asChild size="lg">
            <Link href="/docs">Read the docs</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/pages">See map pages</Link>
          </Button>
        </div>
      </Hero>

      <section className="bg-surface border-y">
        <div className="shell grid gap-x-16 gap-y-9 py-14 md:grid-cols-2 md:py-20 xl:grid-cols-[1.25fr_1fr_1fr]">
          <h2 className={`${heading} md:row-span-2 md:max-xl:col-span-2`}>
            Once it&apos;s in, it&apos;s yours
          </h2>
          {reasons.map(({ title, text }) => (
            <div key={title}>
              <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
              <p className="text-muted-foreground mt-1.5 leading-relaxed text-pretty">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell py-16 md:py-24">
        <h2 className={heading}>Start from a finished page</h2>
        <p className="text-muted-foreground mt-2 mb-9 max-w-xl text-lg text-balance">
          Ten complete pages. Install one, then swap in your own data.
        </p>
        <PageIndex />
      </section>

      <section className="shell pb-16 md:pb-24">
        <div className="bg-mint flex flex-wrap items-center justify-between gap-6 rounded-2xl p-7 md:p-12">
          <div>
            <h2 className={heading}>Free to use, paid for by people</h2>
            <p className="mt-2 max-w-xl text-lg text-balance">
              If a map here saved you a day, chip in from a dollar, or hire Rav
              to build yours.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/support">Support the project</Link>
          </Button>
        </div>
      </section>
    </SitePage>
  );
}

const reasons = [
  {
    title: "It lives in your repo",
    text: "A folder of small files you can read in one sitting. Change one today instead of waiting for a release.",
  },
  {
    title: "No key, no account",
    text: "Our own basemap, in light and dark, on free OpenFreeMap tiles. There is a gray one too, or bring your own.",
  },
  {
    title: "It wears your theme",
    text: "Cards, buttons and legends use your shadcn colors and switch to dark when your app does.",
  },
  {
    title: "It works without a mouse",
    text: "Pins take Enter and Space, hints open on focus, and screen readers hear when the map is loading.",
  },
];
