import { project } from "@/lib/project";
import { docGroups } from "@/site/docs/library";
import { showcase } from "@/showcase";
import { Finder, type FinderGroup } from "./finder";
import { Logo } from "./logo";
import { SectionLinks } from "./section-links";
import { ThemeSwitch } from "./theme-switch";

export function Header() {
  const places: FinderGroup[] = [
    {
      name: "Site",
      links: [
        { label: "Home", href: "/" },
        { label: "Map pages", href: "/pages" },
        { label: "About", href: "/about" },
        { label: "Support", href: "/support" },
        { label: "GitHub", href: project.repoUrl },
      ],
    },
    ...docGroups().map(({ name, docs }) => ({
      name,
      links: docs.map(({ title, href, summary }) => ({
        label: title,
        href,
        hint: summary,
      })),
    })),
    {
      name: "Map pages",
      links: showcase.map(({ slug, title, summary }) => ({
        label: title,
        href: `/pages/${slug}`,
        hint: summary,
      })),
    },
  ];

  return (
    <header className="bg-background sticky top-0 z-40 border-b">
      <div className="flex h-15 items-center gap-1 px-4 md:px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-1">
          <SectionLinks />
          <Finder places={places} />
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
