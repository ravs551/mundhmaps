import fs from "node:fs";
import path from "node:path";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
import { addCommand } from "@/lib/project";
import { showcase } from "@/showcase";
import { SitePage } from "@/site/chrome/site-page";
import { CodePanel } from "@/site/code/code-panel";
import { CopyButton } from "@/site/code/copy-button";
import { PageShot } from "@/site/page-shot";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () =>
  showcase.map(({ slug }) => ({ slug }));

async function find({ params }: PageProps) {
  const { slug } = await params;
  const at = showcase.findIndex((page) => page.slug === slug);
  if (at < 0) notFound();
  return { page: showcase[at], next: showcase[(at + 1) % showcase.length] };
}

export async function generateMetadata(props: PageProps) {
  const { page } = await find(props);
  return pageMeta(page.title, page.summary);
}

export default async function ShowcasePage(props: PageProps) {
  const { page, next } = await find(props);
  const folder = path.join(process.cwd(), "src/showcase", page.slug);
  const files = fs.readdirSync(folder).sort().reverse();

  return (
    <SitePage>
      <div className="shell pt-8 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">
              {page.title}
            </h1>
            <p className="text-muted-foreground mt-1.5 text-lg">
              {page.summary}
            </p>
          </div>
          <Button asChild variant="outline" size="lg">
            <a href={`/view/${page.slug}`}>
              Open full screen <ArrowUpRight />
            </a>
          </Button>
        </div>

        <iframe
          src={`/view/${page.slug}`}
          title={page.title}
          allow="fullscreen; geolocation"
          className="h-[46rem] max-h-[85dvh] w-full rounded-xl border"
        />

        <div className="grid gap-x-12 gap-y-8 pt-12 xl:grid-cols-[22rem_minmax(0,1fr)]">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Add it to your app
            </h2>
            <CopyButton
              text={addCommand(page.slug)}
              what="install command"
              className="bg-code mt-4 w-full border px-4 py-3 text-left font-mono text-[0.8125rem]"
            >
              <span className="min-w-0 flex-1 break-words">
                {addCommand(page.slug)}
              </span>
            </CopyButton>
            <p className="text-muted-foreground mt-4 leading-relaxed">
              This adds the page and the map kit. New here? Read{" "}
              <Link href="/docs/install" className="underline">
                Install
              </Link>{" "}
              first.
            </p>
          </div>
          <div className="min-w-0 space-y-6">
            {files.map((file) => (
              <CodePanel
                key={file}
                title={file}
                code={fs.readFileSync(path.join(folder, file), "utf8")}
              />
            ))}
          </div>
        </div>

        <Link
          href={`/pages/${next.slug}`}
          className="bg-water focus-visible:ring-ring group mt-16 grid items-center gap-8 rounded-2xl p-6 outline-none focus-visible:ring-2 md:grid-cols-[1fr_24rem] md:p-10"
        >
          <span>
            <span className="text-muted-foreground">Next page</span>
            <span className="group-hover:text-primary block text-3xl font-extrabold tracking-tight">
              {next.title}
            </span>
            <span className="mt-1 block text-lg">{next.summary}</span>
          </span>
          <PageShot slug={next.slug} sizes="24rem" />
        </Link>
      </div>
    </SitePage>
  );
}
