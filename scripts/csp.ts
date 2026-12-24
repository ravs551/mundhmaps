/**
 * Runs after `next build`. Next.js puts small scripts in each page, and what
 * they say differs per page. This lists their hashes in the page itself, so
 * the browser runs those scripts and no others. The rest of the policy is in
 * `public/_headers`.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const out = path.join(process.cwd(), "out");
const charset = '<meta charSet="utf-8"/>';

const pages = fs
  .readdirSync(out, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html"));

for (const page of pages) {
  const file = path.join(out, page);
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes(charset)) throw new Error(`${page} has no charset tag`);

  const hashes = new Set(
    [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
      ([, code]) =>
        `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
    ),
  );
  const policy = ["script-src 'self'", ...hashes].join(" ");
  // Before the first script, which is right after the charset.
  fs.writeFileSync(
    file,
    html.replace(
      charset,
      () =>
        `${charset}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`,
    ),
  );
}
console.log(`Wrote the script policy of ${pages.length} pages.`);
