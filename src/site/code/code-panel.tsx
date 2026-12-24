import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { highlight } from "./highlight";

export async function CodePanel({
  code,
  lang,
  title,
  className,
}: {
  code: string;
  lang?: string;
  title?: string;
  className?: string;
}) {
  const html = await highlight(code, lang);
  return (
    <figure
      className={cn(
        "bg-code relative overflow-hidden rounded-lg border",
        className,
      )}
    >
      {title && (
        <figcaption className="text-muted-foreground border-b px-4 py-2.5 font-mono text-xs">
          {title}
        </figcaption>
      )}
      <CopyButton
        text={code}
        className="bg-code absolute top-0.5 right-0.5 z-10"
      />
      <div
        tabIndex={0}
        role="region"
        aria-label={title ?? "Code"}
        className="focus-visible:ring-ring max-h-[34rem] overflow-auto p-4 pr-12 text-[0.8125rem] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-inset"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}
