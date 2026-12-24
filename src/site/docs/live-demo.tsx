"use client";

import { useEffect, useRef, useState } from "react";

import { demos, type DemoName } from "@/demos";

/** A demo that starts when it is about to scroll into view. */
export function LiveDemo({ name }: { name: DemoName }) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const Demo = demos[name];

  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        watcher.disconnect();
      },
      { rootMargin: "300px" },
    );
    watcher.observe(frame.current!);
    return () => watcher.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      className="bg-surface h-96 overflow-hidden rounded-t-xl border border-b-0"
    >
      {near && <Demo />}
    </div>
  );
}
