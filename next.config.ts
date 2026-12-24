import type { NextConfig } from "next";

export default {
  // Plain files, for any static host.
  output: "export",
  images: { unoptimized: true },
  // The docs read prop types with it.
  serverExternalPackages: ["typescript"],
} satisfies NextConfig;
