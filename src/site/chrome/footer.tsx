import { project } from "@/lib/project";

const link = "underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="bg-surface mt-auto border-t">
      <div className="shell flex flex-wrap items-baseline justify-between gap-x-12 gap-y-4 py-10">
        <p>
          Made by{" "}
          <a href={project.author.url} className={`font-bold ${link}`}>
            {project.author.name}
          </a>{" "}
          in Abbotsford, British Columbia.{" "}
          <a href={project.repoUrl} className={link}>
            Source on GitHub
          </a>
          , MIT License.
        </p>
        <p className="text-muted-foreground text-sm">
          Maps from{" "}
          <a href="https://www.openstreetmap.org/copyright" className={link}>
            OpenStreetMap contributors
          </a>{" "}
          and{" "}
          <a href="https://openfreemap.org" className={link}>
            OpenFreeMap
          </a>
          . Built by{" "}
          <a href={project.studio.url} className={link}>
            {project.studio.name}
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
