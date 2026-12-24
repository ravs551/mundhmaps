"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export interface FinderGroup {
  name: string;
  links: { label: string; href: string; hint?: string }[];
}

/** Every place on the site in one list: the search, and the phone menu. */
export function Finder({ places }: { places: FinderGroup[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = places
    .map((group) => ({
      ...group,
      links: group.links.filter(({ label, hint = "" }) => {
        const text = `${group.name} ${label} ${hint}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter(({ links }) => links.length > 0);

  function open() {
    setQuery("");
    dialog.current?.showModal();
  }

  useEffect(() => {
    const shortcut = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      open();
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  // Arrow keys step through the box and the links under it.
  function step(event: KeyboardEvent<HTMLDialogElement>) {
    const direction = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const stops = [
      ...event.currentTarget.querySelectorAll<HTMLElement>("input, a"),
    ];
    if (event.key === "Enter" && event.target === stops[0]) stops[1]?.click();
    if (!direction) return;
    event.preventDefault();
    const at = stops.indexOf(document.activeElement as HTMLElement);
    stops[(at + direction + stops.length) % stops.length].focus();
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search and menu"
        className="hover:bg-accent focus-visible:ring-ring text-muted-foreground flex h-10 cursor-pointer items-center gap-2 rounded-md px-3 outline-none focus-visible:ring-2 md:border"
      >
        <Menu className="text-foreground size-5 md:hidden" />
        <Search className="size-4 max-md:hidden" />
        <span className="pr-6 text-sm max-md:hidden">Find a page</span>
        <kbd className="font-sans text-xs max-md:hidden">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Find a page"
        onKeyDown={step}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest("a")) {
            dialog.current?.close();
          }
        }}
        className="bg-popover text-foreground mx-auto w-full max-w-xl overflow-hidden rounded-xl border p-0 shadow-2xl backdrop:bg-[#173049]/30 max-md:m-3 max-md:w-[calc(100%-1.5rem)] md:mt-[12vh]"
      >
        <div className="flex max-h-[80dvh] flex-col md:max-h-[64vh]">
          <label className="flex items-center gap-3 border-b px-4">
            <Search className="text-muted-foreground size-5" aria-hidden />
            <span className="sr-only">Find a page</span>
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pins, ferry, theme…"
              className="h-14 flex-1 bg-transparent text-lg outline-none"
            />
          </label>
          <div className="overflow-y-auto p-2">
            {found.map(({ name, links }) => (
              <section key={name} className="p-1 pb-3">
                <h2 className="px-2 pb-1 text-sm font-bold">{name}</h2>
                <ul className="grid sm:grid-cols-2">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="hover:bg-accent focus:bg-water block rounded-md px-2 py-2 outline-none"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {found.length === 0 && (
              <p className="text-muted-foreground p-4">
                Nothing matches “{query}”. Try a shorter word.
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
