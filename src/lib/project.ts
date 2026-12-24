const repository = "ravs551/mundhmaps";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://mundhmaps.pages.dev";

export const project = {
  name: "Mundh Maps",
  tagline: "Maps that feel like the rest of your app",
  repository,
  repoUrl: `https://github.com/${repository}`,
  siteUrl,
  author: { name: "Rav Mundh", url: "https://github.com/ravs551" },
  support: {
    once: [
      { amount: 1, url: "https://buy.stripe.com/00wfZjdwcdVr8a9af3a7C03" },
      { amount: 5, url: "https://buy.stripe.com/6oU5kFfEk3gN7651Ixa7C04" },
      { amount: 10, url: "https://buy.stripe.com/7sYbJ32Ry18F9ed4UJa7C05" },
      { amount: 100, url: "https://buy.stripe.com/8x29AV63K9Fb0HH5YNa7C06" },
    ],
    monthly: {
      person: "https://buy.stripe.com/14A9AV63KaJf2PP72Ra7C07",
      company: "https://buy.stripe.com/4gMdRb77OeZv0HHevja7C08",
    },
    manage: "https://billing.stripe.com/p/login/dRm28t8bSeZv1LL72Ra7C00",
  },
  studio: { name: "Shaxx Digital", url: "https://shaxx.ca" },
} as const;

/** The command that adds a registry item to someone's app. */
export const addCommand = (item: string) =>
  `npx shadcn@latest add ${siteUrl}/r/${item}.json`;
