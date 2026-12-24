import { readProps } from "./props";

export function PropsList({ of }: { of: string }) {
  return (
    <dl className="divide-y rounded-lg border">
      {readProps(of).map(({ name, type, required, fallback, about }) => (
        <div key={name} className="px-4 py-3.5">
          <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-sm">
            <b>{name}</b>
            <span className="text-muted-foreground break-words">{type}</span>
            {required && (
              <span className="text-primary font-sans text-xs font-bold">
                Required
              </span>
            )}
            {fallback && (
              <span className="text-muted-foreground font-sans text-xs">
                Default <code>{fallback}</code>
              </span>
            )}
          </dt>
          {about && <dd className="mt-1 leading-relaxed">{about}</dd>}
        </div>
      ))}
    </dl>
  );
}
