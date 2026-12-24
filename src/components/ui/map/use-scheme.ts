import { useSyncExternalStore } from "react";

import type { Scheme } from "./basemap";

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)");

/** The page's theme: a class or `data-theme` on <html>, else the system's. */
function readScheme(): Scheme {
  const { classList, dataset } = document.documentElement;
  for (const scheme of ["dark", "light"] as const) {
    if (classList.contains(scheme) || dataset.theme === scheme) return scheme;
  }
  return systemDark().matches ? "dark" : "light";
}

function watchScheme(notify: () => void) {
  const page = new MutationObserver(notify);
  page.observe(document.documentElement, {
    attributeFilter: ["class", "data-theme"],
  });
  const system = systemDark();
  system.addEventListener("change", notify);
  return () => {
    page.disconnect();
    system.removeEventListener("change", notify);
  };
}

export function useScheme(fixed?: Scheme): Scheme {
  const detected = useSyncExternalStore(watchScheme, readScheme, () => "light");
  return fixed ?? (detected as Scheme);
}
