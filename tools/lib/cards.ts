/**
 * Every page's share card: what tools/assets.ts renders into a plan's web/public/og/, and what its
 * --check compares with web/public/og/cards.json so a card cannot go stale when a title or a number
 * moves. The text is the page's own metadata (the plan's plan.ts, the technology summaries), filled
 * from the model the same way the site fills it. The site config is the plan's the command runs in
 * (tools/lib/register.ts).
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Content } from "@phosphoros/engine/content";
import type { Registry } from "@phosphoros/engine/registry";
import { fill } from "@phosphoros/engine/template";
import {
  cardFor,
  EXPLORE,
  NUMBERS,
  PLACES,
  SECTIONS,
  SITE,
  SOURCES,
  TECH_INDEX,
} from "@phosphoros/site/lib/site";

export interface Card {
  href: string;
  /** Path under web/public. */
  file: string;
  where: string;
  title: string;
  line: string;
  foot: string;
}

export function pageCards(root: string, r: Registry, content: Content): Card[] {
  const card = (href: string, title: string, line: string, foot: string): Card => ({
    href,
    file: cardFor(href),
    where: `${SITE.replace(/^https:\/\//, "")}${href}`,
    title,
    line: line.replace(/\s+/g, " ").trim(),
    foot,
  });
  const techs = content.technologies.filter((t) =>
    existsSync(join(root, `docs/technologies/${t.id}.md`)),
  );
  return [
    ...SECTIONS.filter((s) => existsSync(join(root, s.doc))).map((s) =>
      card(s.href, s.title, s.description, "An open engineering plan"),
    ),
    ...(existsSync(join(root, TECH_INDEX.doc))
      ? [
          card(
            TECH_INDEX.href,
            TECH_INDEX.title,
            TECH_INDEX.description,
            `${techs.length} inventions, each labelled`,
          ),
        ]
      : []),
    ...techs.map((t, i) =>
      card(
        `/technologies/${t.id}`,
        t.name,
        fill(t.summary, (id) => r.get(id)),
        `Technology ${i + 1} of ${techs.length}, ${PLACES[t.place]?.card ?? t.place}`,
      ),
    ),
    ...(EXPLORE
      ? [card(EXPLORE.href, EXPLORE.title, EXPLORE.description, "Runs the model in your browser")]
      : []),
    card(NUMBERS.href, NUMBERS.title, NUMBERS.description, "Every number shows its basis"),
    card(SOURCES.href, SOURCES.title, SOURCES.description, "Every claim cited"),
  ];
}

const ESCAPE: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/** The card template with a card's text in its [[slots]]. */
export function cardHtml(template: string, c: Card): string {
  return template.replace(/\[\[(\w+)\]\]/g, (_, k: keyof Card) =>
    String(c[k]).replace(/[&<>"]/g, (ch) => ESCAPE[ch] as string),
  );
}
