import { codeToHtml } from "shiki";

export const highlight = (code: string, lang = "tsx") =>
  codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light-default", dark: "night-owl" },
    defaultColor: false,
  });
