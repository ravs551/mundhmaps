# Use with an AI agent

Teach Claude Code, Cursor or another agent to use the kit.

An agent that knows the kit writes working maps the first time. Give it the skill, or point it at these docs.

## Add the skill

```bash
npx skills add {{repository}}
```

It holds the rules, every prop and an example for each part.

## Or share a link

- [{{site}}/llms.txt]({{site}}/llms.txt) lists every docs page.
- [{{site}}/llms-full.txt]({{site}}/llms-full.txt) has all of them in one file.
- Any docs page is also plain Markdown: add `.md` to its address, such as [/docs/pins.md]({{site}}/docs/pins.md).

## A prompt to start with

```text
Add a map to this app with Mundh Maps. Read {{site}}/llms-full.txt first,
then run: {{add map}}
Show our location with a pin that opens a card with our address and hours.
```
