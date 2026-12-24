import type { Metadata } from "next";

import { showcase, type ShowcasePage } from "@/showcase";
import { ShowcaseView } from "@/showcase/view";

export const metadata: Metadata = { robots: { index: false } };
export const dynamicParams = false;
export const generateStaticParams = () =>
  showcase.map(({ slug }) => ({ slug }));

export default async function View({
  params,
}: {
  params: Promise<{ slug: ShowcasePage["slug"] }>;
}) {
  return <ShowcaseView slug={(await params).slug} />;
}
