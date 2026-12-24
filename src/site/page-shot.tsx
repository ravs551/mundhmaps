import { cn } from "@/lib/utils";

const themes = { light: "dark:hidden", dark: "hidden dark:block" };

/** A map page's picture. `npm run shots` takes them, in two widths. */
export function PageShot({
  slug,
  sizes,
  className,
}: {
  slug: string;
  sizes: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block aspect-[16/10] overflow-hidden rounded-xl border",
        className,
      )}
    >
      {Object.entries(themes).map(([theme, visibility]) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={theme}
          src={`/pages/${slug}-${theme}.webp`}
          srcSet={`/pages/${slug}-${theme}-640.webp 640w, /pages/${slug}-${theme}.webp 1280w`}
          sizes={sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className={cn("absolute inset-0 size-full object-cover", visibility)}
        />
      ))}
    </span>
  );
}
