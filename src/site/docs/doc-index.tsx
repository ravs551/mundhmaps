"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function DocIndex({
  groups,
}: {
  groups: { name: string; docs: { title: string; href: string }[] }[];
}) {
  const path = usePathname();
  return (
    <nav
      aria-label="Docs"
      className="sticky top-15 hidden h-[calc(100dvh-3.75rem)] w-52 shrink-0 overflow-y-auto py-8 lg:block"
    >
      {groups.map(({ name, docs }) => (
        <div key={name} className="mb-7">
          <h2 className="mb-1.5 font-extrabold">{name}</h2>
          <ul className="border-l">
            {docs.map(({ title, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                  className={cn(
                    "focus-visible:ring-ring -ml-px block border-l-2 border-transparent py-1.5 pl-4 outline-none focus-visible:ring-2",
                    path === href
                      ? "border-primary font-bold"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
