"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** Copies `text` and says so for a moment. */
export function CopyButton({
  text,
  what = "code",
  className,
  children,
}: {
  text: string;
  /** Finishes "Copy …" for screen readers. */
  what?: string;
  className?: string;
  /** Shown before the icon, for buttons that hold the text itself. */
  children?: React.ReactNode;
}) {
  const [said, setSaid] = useState<"Copied" | "Couldn't copy">();

  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(undefined), 1600);
    return () => clearTimeout(timer);
  }, [said]);

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setSaid("Copied"),
      () => setSaid("Couldn't copy"),
    );

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "hover:bg-accent focus-visible:ring-ring flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm transition-colors outline-none focus-visible:ring-2 [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
    >
      {children}
      <span className="sr-only">Copy {what}</span>
      {said === "Copied" ? <Check /> : <Copy />}
      <span
        role="status"
        className={said === "Couldn't copy" ? undefined : "sr-only"}
      >
        {said}
      </span>
    </button>
  );
}
