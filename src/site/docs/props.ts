import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const kit = path.join(process.cwd(), "src/components/ui/map");

export interface Prop {
  name: string;
  type: string;
  required: boolean;
  fallback?: string;
  about: string;
}

/**
 * Reads the props of a component from its source, so the docs can't drift:
 * `<Name>Props` for names, types and comments, and the component's own
 * parameters for defaults.
 */
export function readProps(component: string): Prop[] {
  for (const file of fs.readdirSync(kit)) {
    if (!file.endsWith(".tsx")) continue;
    const text = fs.readFileSync(path.join(kit, file), "utf8");
    if (!text.includes(`interface ${component}Props`)) continue;
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const fallbacks = readFallbacks(source, component);
    const props: Prop[] = [];
    for (const node of source.statements) {
      if (!ts.isInterfaceDeclaration(node)) continue;
      if (node.name.text !== `${component}Props`) continue;
      for (const member of node.members) {
        if (!ts.isPropertySignature(member)) continue;
        const name = (member.name as ts.Identifier).text;
        props.push({
          name,
          type: (member.type?.getText() ?? "").replace(/\s+/g, " "),
          required: !member.questionToken,
          fallback: fallbacks[name],
          about: readComment(member),
        });
      }
    }
    return props;
  }
  throw new Error(`No ${component}Props in ${kit}`);
}

function readFallbacks(source: ts.SourceFile, component: string) {
  const found: Record<string, string> = {};
  for (const node of source.statements) {
    if (!ts.isFunctionDeclaration(node) || node.name?.text !== component) {
      continue;
    }
    const pattern = node.parameters[0]?.name;
    if (!pattern || !ts.isObjectBindingPattern(pattern)) continue;
    for (const { name, propertyName, initializer } of pattern.elements) {
      // Anything longer than a literal is explained in the comment instead.
      const text = initializer?.getText();
      if (text && /^["\d[tf-]/.test(text)) {
        found[(propertyName ?? name).getText()] = text;
      }
    }
  }
  return found;
}

function readComment(node: ts.Node) {
  return ts
    .getJSDocCommentsAndTags(node)
    .map((doc) => (typeof doc.comment === "string" ? doc.comment : ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function propsTable(component: string) {
  const cell = (text: string) => text.replaceAll("|", "\\|");
  const rows = readProps(component).map(
    ({ name, type, required, fallback, about }) =>
      `| \`${name}\`${required ? " (required)" : ""} | \`${cell(type)}\` | ${
        fallback ? `\`${fallback}\`` : ""
      } | ${cell(about)} |`,
  );
  return [
    "| Prop | Type | Default | What it does |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
}
