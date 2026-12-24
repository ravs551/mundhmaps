"use client";

import Link from "next/link";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { showcase, type ShowcasePage } from "@/showcase";
import { PageShot } from "@/site/page-shot";

/** Names on the right; the one you point at shows on the left. */
export function PageIndex() {
  const [current, setCurrent] = useState<ShowcasePage>(showcase[0]);

  return (
    <div className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <Link
        href={`/pages/${current.slug}`}
        tabIndex={-1}
        aria-hidden
        className="max-lg:hidden"
      >
        <PageShot
          key={current.slug}
          slug={current.slug}
          sizes="(min-width: 1472px) 1060px, 70vw"
        />
        <span className="mt-3 block text-lg">{current.summary}</span>
      </Link>
      <ul className="max-lg:divide-y">
        {showcase.map((page) => (
          <li key={page.slug}>
            <Link
              href={`/pages/${page.slug}`}
              onPointerEnter={() => setCurrent(page)}
              onFocus={() => setCurrent(page)}
              className={cn(
                "focus-visible:ring-ring flex items-center gap-4 rounded-md py-3 text-lg font-bold outline-none focus-visible:ring-2 lg:px-4 lg:py-3.5",
                page === current
                  ? "lg:bg-water"
                  : "lg:text-muted-foreground lg:hover:text-foreground",
              )}
            >
              <PageShot
                slug={page.slug}
                sizes="7rem"
                className="w-28 shrink-0 rounded-md lg:hidden"
              />
              <span>
                {page.title}
                <span className="text-muted-foreground block text-sm font-normal lg:hidden">
                  {page.summary}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
