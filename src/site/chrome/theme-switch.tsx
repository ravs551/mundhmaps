"use client";

import { SunMoon } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Switch between light and dark"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="hover:bg-accent focus-visible:ring-ring grid size-10 cursor-pointer place-items-center rounded-md outline-none focus-visible:ring-2"
    >
      <SunMoon className="size-5" />
    </button>
  );
}
