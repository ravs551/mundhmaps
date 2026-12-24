import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SitePage } from "@/site/chrome/site-page";
import { TitleBand } from "@/site/chrome/title-band";

export default function NotFound() {
  return (
    <SitePage>
      <TitleBand
        title="Off the edge of the map"
        intro="This page doesn't exist, or it has moved."
      />
      <div className="shell flex gap-3 py-12">
        <Button asChild size="lg">
          <Link href="/">Go home</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/docs">Read the docs</Link>
        </Button>
      </div>
    </SitePage>
  );
}
