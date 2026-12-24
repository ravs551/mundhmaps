import fs from "node:fs";
import path from "node:path";

import { addCommand, project } from "@/lib/project";
import { propsTable } from "./props";

const root = process.cwd();
const contentDir = path.join(root, "content/docs");

// The reading order. Titles and summaries live in the files.
const order = {
  Start: ["index", "install", "agents"],
  Parts: [
    "map",
    "pins",
    "cards",
    "tools",
    "paths",
    "arcs",
    "shapes",
    "dots",
    "clusters",
    "legend",
  ],
  Guides: ["basemaps", "theming", "camera", "maplibre", "hosting"],
};

export interface Doc {
  slug: string;
  href: string;
  title: string;
  summary: string;
  /** Markdown with `demo` and `props` blocks still in it. */
  source: string;
}

export function readDoc(slug: string): Doc {
  const file = fs.readFileSync(path.join(contentDir, `${slug}.md`), "utf8");
  const [, title, summary, source] =
    /^# (.+)\n\n(.+)\n\n([\s\S]+)$/.exec(file) ?? [];
  if (!source) throw new Error(`${slug}.md needs a title and a summary`);
  const href = slug === "index" ? "/docs" : `/docs/${slug}`;
  return { slug, href, title, summary, source: fillIn(source) };
}

export const docGroups = () =>
  Object.entries(order).map(([name, slugs]) => ({
    name,
    docs: slugs.map(readDoc),
  }));

export const allDocs = () => docGroups().flatMap(({ docs }) => docs);

export const readDemo = (name: string) =>
  fs.readFileSync(path.join(root, "src/demos", `${name}.tsx`), "utf8");

/** Plain Markdown for agents and "copy page": demos as code, props as tables. */
export function toMarkdown({ title, summary, source }: Doc) {
  const body = source.replace(
    /```(demo|props)\n(.+)\n```/g,
    (_, kind: string, name: string) =>
      kind === "demo"
        ? `\`\`\`tsx\n${readDemo(name).trimEnd()}\n\`\`\``
        : propsTable(name),
  );
  return `# ${title}\n\n${summary}\n\n${body}`;
}

const fillIn = (text: string) =>
  text
    .replaceAll("{{site}}", project.siteUrl)
    .replaceAll("{{repo}}", project.repoUrl)
    .replaceAll("{{repository}}", project.repository)
    .replaceAll("{{add map}}", addCommand("map"));
