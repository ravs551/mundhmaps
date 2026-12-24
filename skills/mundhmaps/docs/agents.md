# Use with an AI agent

Teach Claude Code, Cursor or another agent to use the kit.

An agent that knows the kit writes working maps the first time. Give it the skill, or point it at these docs.

## Add the skill

```bash
npx skills add ravs551/mundhmaps
```

It holds the rules, every prop and an example for each part.

## Or share a link

- [https://mundhmaps.pages.dev/llms.txt](https://mundhmaps.pages.dev/llms.txt) lists every docs page.
- [https://mundhmaps.pages.dev/llms-full.txt](https://mundhmaps.pages.dev/llms-full.txt) has all of them in one file.
- Any docs page is also plain Markdown: add `.md` to its address, such as [/docs/pins.md](https://mundhmaps.pages.dev/docs/pins.md).

## A prompt to start with

```text
Add a map to this app with Mundh Maps. Read https://mundhmaps.pages.dev/llms-full.txt first,
then run: npx shadcn@latest add https://mundhmaps.pages.dev/r/map.json
Show our location with a pin that opens a card with our address and hours.
```
