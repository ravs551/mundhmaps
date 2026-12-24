import type { ReactNode } from "react";

/** The strip that opens a page, edged with a chart's scale bar. */
export function TitleBand({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children?: ReactNode;
}) {
  return (
    <div className="bg-water">
      <div className="shell flex flex-wrap items-end justify-between gap-x-10 gap-y-5 py-10 md:py-14">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
            {title}
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl text-lg text-pretty">
            {intro}
          </p>
        </div>
        {children}
      </div>
      <div aria-hidden className="chart-scale" />
    </div>
  );
}
