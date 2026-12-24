import Link from "next/link";

import { project } from "@/lib/project";

/** A folded map whose four panels make an M. */
export function Logo() {
  return (
    <Link
      href="/"
      className="focus-visible:ring-ring flex items-center gap-2.5 rounded-sm text-lg font-extrabold tracking-tight outline-none focus-visible:ring-2"
    >
      <svg viewBox="0 0 24 20" aria-hidden className="h-5">
        <path d="M0 2.5 6 0v17.5L0 20ZM12 6l6-6v17.5L12 20Z" fill="#cde6f1" />
        <path d="m6 0 6 6v14l-6-2.5ZM18 0l6 2.5V20l-6-2.5Z" fill="#6fb3d2" />
        <circle cx="18" cy="9" r="2" fill="#b0156f" />
      </svg>
      {project.name}
    </Link>
  );
}
