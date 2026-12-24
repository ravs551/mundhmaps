import { marked, type Token, type Tokens } from "marked";
import type { ReactNode } from "react";

import type { DemoName } from "@/demos";
import { CodePanel } from "@/site/code/code-panel";
import { readDemo } from "./library";
import { LiveDemo } from "./live-demo";
import { PropsList } from "./props-list";

export const toId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

interface Section {
  heading?: string;
  tokens: Token[];
  demos: string[];
}

/** Text on the left; each section's live map stays beside it. */
export function DocBody({ source }: { source: string }) {
  return splitSections(source).map(({ heading, tokens, demos }, index) => (
    <section
      key={heading ?? index}
      id={heading && toId(heading)}
      className="grid gap-x-12 gap-y-6 border-b py-10 last:border-0 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]"
    >
      <div className="max-w-[42rem] min-w-0">
        {heading && (
          <h2 className="mb-4 text-2xl font-extrabold tracking-tight">
            {heading}
          </h2>
        )}
        <div className="space-y-5">{renderTokens(tokens)}</div>
      </div>
      {demos.length > 0 && (
        <div className="min-w-0 space-y-6">
          {demos.map((name) => (
            <div key={name} className="xl:sticky xl:top-20">
              <LiveDemo name={name as DemoName} />
              <CodePanel
                code={readDemo(name)}
                className="rounded-t-none rounded-b-xl [&_[role=region]]:max-h-72"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  ));
}

function splitSections(source: string) {
  const sections: Section[] = [{ tokens: [], demos: [] }];
  for (const token of marked.lexer(source)) {
    if (token.type === "heading" && token.depth === 2) {
      sections.push({ heading: token.text, tokens: [], demos: [] });
    } else if (token.type === "code" && token.lang === "demo") {
      sections.at(-1)!.demos.push(token.text);
    } else {
      sections.at(-1)!.tokens.push(token);
    }
  }
  return sections.filter(
    ({ heading, tokens, demos }) =>
      heading || demos.length || tokens.some(({ type }) => type !== "space"),
  );
}

// Runs of ordinary Markdown become HTML; code and props get components.
function renderTokens(tokens: Token[]) {
  const parts: ReactNode[] = [];
  let plain: Token[] = [];
  const flush = () => {
    if (plain.some(({ type }) => type !== "space")) {
      const html = marked.parser(plain);
      parts.push(
        <div
          key={parts.length}
          className="prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      );
    }
    plain = [];
  };
  for (const token of tokens) {
    if (token.type !== "code") {
      plain.push(token);
      continue;
    }
    flush();
    const { lang, text } = token as Tokens.Code;
    parts.push(
      lang === "props" ? (
        <PropsList key={parts.length} of={text} />
      ) : (
        <CodePanel key={parts.length} code={text} lang={lang} />
      ),
    );
  }
  flush();
  return parts;
}
