import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";

const root = path.join(process.cwd(), "out");
const types: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

/** The `/*` block of `_headers`, which Cloudflare sends with every file. */
function siteHeaders() {
  const lines = fs
    .readFileSync(path.join(root, "_headers"), "utf8")
    .split("\n");
  const start = lines.indexOf("/*") + 1;
  const end = lines.indexOf("", start);
  return Object.fromEntries(
    lines.slice(start, end).map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
}

/** Serves `out/` with its headers, the way Cloudflare Pages does. */
export async function serve() {
  const headers = siteHeaders();
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url!, "http://localhost");
    const name = pathname === "/" ? "/index" : pathname;
    const file = [name, `${name}.html`]
      .map((name) => path.join(root, path.normalize(name)))
      .find((file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile());
    if (!file) return response.writeHead(404, headers).end();
    const type = types[path.extname(file)] ?? "application/octet-stream";
    response.writeHead(200, { ...headers, "Content-Type": type });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}
