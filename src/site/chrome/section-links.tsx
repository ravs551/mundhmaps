"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const sections = [
  { label: "Docs", href: "/docs" },
  { label: "Map pages", href: "/pages" },
  { label: "About", href: "/about" },
  { label: "Support", href: "/support" },
];

export function SectionLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="mr-2 flex gap-1 max-md:hidden">
      {sections.map(({ label, href }) => {
        const here = path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={here ? "true" : undefined}
            className={cn(
              "focus-visible:ring-ring rounded-md px-3 py-2 font-medium outline-none focus-visible:ring-2",
              here ? "bg-water" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
