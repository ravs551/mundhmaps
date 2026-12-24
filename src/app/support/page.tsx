import { SitePage } from "@/site/chrome/site-page";
import { TitleBand } from "@/site/chrome/title-band";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
import { project } from "@/lib/project";

export const metadata = pageMeta(
  "Support",
  "Chip in once, sponsor every month, or hire Rav Mundh to build your map.",
);

const { once, monthly, manage } = project.support;

export default function SupportPage() {
  return (
    <SitePage>
      <TitleBand
        title="Support Mundh Maps"
        intro="The components are free, for work and for fun. Money pays for time to fix bugs and add more of them."
      />

      <div className="shell space-y-16 py-14 md:space-y-20 md:py-20">
        <section aria-labelledby="once">
          <h2 id="once" className={headingClass}>
            Chip in once
          </h2>
          <p className={leadClass}>
            Pick an amount in Canadian dollars. You pay with Stripe.
          </p>
          {/* A chart's scale bar, with amounts for distances. */}
          <ul className="border-input mt-7 grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-[2fr_3fr_4fr_6fr]">
            {once.map(({ amount, url }) => (
              <li
                key={amount}
                className="even:bg-water max-sm:nth-3:bg-water max-sm:nth-4:bg-background"
              >
                <a
                  href={url}
                  aria-label={`Pay ${amount} Canadian ${amount === 1 ? "dollar" : "dollars"} once`}
                  className="hover:bg-primary hover:text-primary-foreground focus-visible:ring-ring flex h-24 items-end px-4 pb-2 text-4xl font-extrabold tracking-tight transition-colors outline-none focus-visible:ring-4 focus-visible:ring-inset md:h-28 md:text-5xl"
                >
                  ${amount}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="monthly">
          <h2 id="monthly" className={headingClass}>
            Sponsor every month
          </h2>
          <p className={leadClass}>
            Cancel any time from the{" "}
            <a
              href={manage}
              className="decoration-primary underline underline-offset-4"
            >
              sponsor account page
            </a>
            .
          </p>
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            <Tier
              price="$10 a month"
              text="For people. Your name goes in the list of sponsors on this page."
              href={monthly.person}
              label="Sponsor for $10 a month"
            />
            <Tier
              price="$100 a month"
              text="For companies. Your name and link go on this page and in the project's README."
              href={monthly.company}
              label="Sponsor for $100 a month"
            />
          </div>
          <p className="text-muted-foreground mt-5">
            No sponsors yet. The first name here could be yours.
          </p>
        </section>

        <section
          aria-labelledby="hire"
          className="bg-mint rounded-2xl p-6 md:p-12"
        >
          <h2 id="hire" className={headingClass}>
            Have your map built for you
          </h2>
          <p className="mt-2 max-w-2xl text-lg leading-snug">
            Store locators, delivery tracking, service areas or a dashboard,
            built into your site by {project.author.name} at{" "}
            {project.studio.name}. Say what you need and you&apos;ll get a
            quote.
          </p>
          <Button asChild size="lg" className="mt-6">
            <a href={`${project.studio.url}/contact`}>Ask for a quote</a>
          </Button>
        </section>

        <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
          All amounts are in Canadian dollars. Stripe handles the payment and{" "}
          {project.studio.name} receives it. This isn&apos;t a charity, so there
          is no tax receipt.
        </p>
      </div>
    </SitePage>
  );
}

function Tier({
  price,
  text,
  href,
  label,
}: {
  price: string;
  text: string;
  href: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-start rounded-xl border p-6 md:p-7">
      <h3 className="text-2xl font-extrabold tracking-tight">{price}</h3>
      <p className="mt-1.5 mb-5 leading-relaxed">{text}</p>
      <Button asChild variant="outline" size="lg" className="mt-auto">
        <a href={href}>{label}</a>
      </Button>
    </div>
  );
}

const headingClass = "text-3xl font-extrabold tracking-tight";
const leadClass = "text-muted-foreground mt-2 text-lg leading-snug";
