import Link from "next/link";
import { notFound } from "next/navigation";

import { pageMeta } from "@/lib/page-meta";
import { SitePage } from "@/site/chrome/site-page";
import { CopyButton } from "@/site/code/copy-button";
import { DocBody } from "@/site/docs/doc-body";
import { DocIndex } from "@/site/docs/doc-index";
import { allDocs, docGroups, toMarkdown } from "@/site/docs/library";

interface DocPageProps {
  params: Promise<{ slug?: string[] }>;
}

export const dynamicParams = false;
export const generateStaticParams = () =>
  allDocs().map(({ slug }) => ({ slug: slug === "index" ? [] : [slug] }));

async function find({ params }: DocPageProps) {
  const { slug = ["index"] } = await params;
  const docs = allDocs();
  const at = docs.findIndex((doc) => doc.slug === slug.join("/"));
  if (at < 0) notFound();
  return { doc: docs[at], next: docs[at + 1] };
}

export async function generateMetadata(props: DocPageProps) {
  const { doc } = await find(props);
  return pageMeta(doc.title, doc.summary);
}

export default async function DocPage(props: DocPageProps) {
  const { doc, next } = await find(props);
  const groups = docGroups().map(({ name, docs }) => ({
    name,
    docs: docs.map(({ title, href }) => ({ title, href })),
  }));

  return (
    <SitePage>
      <div className="shell flex gap-12">
        <DocIndex groups={groups} />
        <article className="min-w-0 flex-1 pt-10">
          <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-7">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
                {doc.title}
              </h1>
              <p className="text-muted-foreground mt-3 max-w-2xl text-lg">
                {doc.summary}
              </p>
            </div>
            <CopyButton
              text={toMarkdown(doc)}
              what="this page as Markdown"
              className="border"
            >
              <span aria-hidden>Copy page</span>
            </CopyButton>
          </header>
          <div aria-hidden className="chart-scale" />
          <DocBody source={doc.source} />
          {next && (
            <Link
              href={next.href}
              className="bg-water hover:bg-accent focus-visible:ring-ring mt-4 mb-16 block rounded-xl p-6 outline-none focus-visible:ring-2"
            >
              <span className="text-muted-foreground">Next</span>
              <span className="block text-xl font-extrabold">{next.title}</span>
              <span className="mt-0.5 block">{next.summary}</span>
            </Link>
          )}
        </article>
      </div>
    </SitePage>
  );
}
