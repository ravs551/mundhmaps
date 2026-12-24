/**
 * Writes everything that is made from the source: the registry files people
 * install, the docs as plain Markdown, and the agent skill. Also copies the
 * map worker out of MapLibre, so the site serves its own.
 */
import fs from "node:fs";
import path from "node:path";

import { project } from "../src/lib/project";
import { showcase } from "../src/showcase";
import { allDocs, docGroups, toMarkdown } from "../src/site/docs/library";

const root = process.cwd();
const versions = JSON.parse(read("package.json")).dependencies;

function read(file: string) {
  return fs.readFileSync(path.join(root, file), "utf8");
}
function write(file: string, content: string | object) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(
    target,
    typeof content === "string"
      ? `${content.trimEnd()}\n`
      : `${JSON.stringify(content, null, 2)}\n`,
  );
}

interface ItemInput {
  name: string;
  type: "registry:ui" | "registry:block";
  title: string;
  description: string;
  /** Where the source is, and where it goes in someone's app. */
  from: string;
  to: string;
}

function registryItem({ from, to, ...item }: ItemInput) {
  const files = fs
    .readdirSync(path.join(root, from))
    .sort()
    .map((file) => ({
      path: `${from}/${file}`,
      target: `${to}/${file}`,
      type:
        item.type === "registry:ui"
          ? "registry:ui"
          : file === "page.tsx"
            ? "registry:page"
            : "registry:file",
      content: read(`${from}/${file}`),
    }));
  const imports = new Set(
    files.flatMap(({ content }) =>
      [...content.matchAll(/from "([^"]+)"/g)].map(([, source]) => source),
    ),
  );
  const parts = [...imports].flatMap((source) => {
    const part = source.replace("@/components/ui/", "");
    if (part === source) return [];
    return part === "map" ? `${project.siteUrl}/r/map.json` : part;
  });
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    author: `${project.author.name} <${project.author.url}>`,
    ...item,
    dependencies: Object.keys(versions)
      .filter((name) => imports.has(name) && !/^(react|next)/.test(name))
      .map((name) => `${name}@${versions[name]}`),
    registryDependencies: parts,
    files,
  };
}

const items = [
  registryItem({
    name: "map",
    type: "registry:ui",
    title: "Map kit",
    description: "Maps, pins, cards, paths, arcs, shapes, dots and clusters.",
    from: "src/components/ui/map",
    to: "components/ui/map",
  }),
  ...showcase.map(({ slug, title, summary }) =>
    registryItem({
      name: slug,
      type: "registry:block",
      title,
      description: summary,
      from: `src/showcase/${slug}`,
      to: `app/${slug}`,
    }),
  ),
];
for (const item of items) write(`public/r/${item.name}.json`, item);
write("public/r/registry.json", {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "mundhmaps",
  homepage: project.siteUrl,
  items: items.map(({ files, ...item }) => ({
    ...item,
    files: files.map(({ path, target, type }) => ({ path, target, type })),
  })),
});

const worker = "maplibre-gl-worker.mjs";
fs.copyFileSync(
  path.join(root, "node_modules/maplibre-gl/dist", worker),
  path.join(root, "public", worker),
);

const docs = allDocs();
for (const doc of docs) write(`public/docs/${doc.slug}.md`, toMarkdown(doc));
write("public/llms-full.txt", docs.map(toMarkdown).join("\n\n---\n\n"));
write(
  "public/llms.txt",
  [
    `# ${project.name}`,
    `> ${project.tagline}. Map components for React, installed as source with the shadcn CLI.`,
    ...docGroups().map(({ name, docs }) =>
      [
        `## ${name}`,
        ...docs.map(
          ({ slug, title, summary }) =>
            `- [${title}](${project.siteUrl}/docs/${slug}.md): ${summary}`,
        ),
      ].join("\n"),
    ),
    [
      "## Map pages",
      ...showcase.map(
        ({ slug, title, summary }) =>
          `- [${title}](${project.siteUrl}/r/${slug}.json): ${summary}`,
      ),
    ].join("\n"),
  ].join("\n\n"),
);

const skill = "skills/mundhmaps";
for (const doc of docs) write(`${skill}/docs/${doc.slug}.md`, toMarkdown(doc));
write(
  `${skill}/SKILL.md`,
  `---
name: mundhmaps
description: Build maps in React with Mundh Maps (MapView, Pin, Path, Arcs, Shapes, Dots, Clusters). Use when adding or changing a map, store locator, route, service area or globe in an app that uses shadcn/ui.
---

# ${project.name}

Install: \`npx shadcn@latest add ${project.siteUrl}/r/map.json\`. The source lands in \`components/ui/map\`; import from \`@/components/ui/map\`.

## Rules

1. Coordinates are \`[longitude, latitude]\`, in that order.
2. The element around \`MapView\` needs a height.
3. Paths, arcs, shapes, dots and clusters need real color values. CSS classes and variables don't reach them.
4. Give a \`Pin\` without visible text a \`label\`.
5. Use \`Clusters\`, not pins, from about a hundred points.
6. Keep the attribution visible.
7. In your own layers, wait for \`ready\` from \`useMapView()\` and clean up after yourself.

## Read before you use a part

${docs.map(({ slug, title, summary }) => `- [${title}](docs/${slug}.md): ${summary}`).join("\n")}

## Finished pages

Install with \`npx shadcn@latest add ${project.siteUrl}/r/<name>.json\`.

${showcase.map(({ slug, summary }) => `- \`${slug}\`: ${summary}`).join("\n")}
`,
);
console.log(`Wrote ${items.length} registry items and ${docs.length} docs.`);
