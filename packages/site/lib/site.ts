/**
 * The site's map: every page, the document it renders and where its source lives, from the plan the
 * app renders (@phosphoros/plan, its plans/<id>/plan.ts).
 */
import { calcCommand } from "@phosphoros/engine/default";
import { PLAN as plan } from "@phosphoros/plan";
import type { Plan } from "../plan.ts";

/** Read as a `Plan`, so a field a plan leaves out reads as undefined rather than failing to type. */
const PLAN: Plan = plan;

export const NAME = PLAN.name;
/** The command that runs this plan's model from a clone of the repository. */
export const CALC = calcCommand(PLAN.id);
/** The Overlook site id the layout counts page views under, if the plan has one. */
export const ANALYTICS = PLAN.analytics;
export const PLACES = PLAN.places;
export const MARK = PLAN.mark;
export const SITE = `https://${PLAN.domain}`;
export const REPO = PLAN.repo;
export const BRANCH = "main";
export const TAGLINE = PLAN.tagline;
export const DESCRIPTION = PLAN.description;
export const {
  sections: SECTIONS,
  home: HOME,
  techIndex: TECH_INDEX,
  nav: NAV,
  pages: PAGES,
} = PLAN;
export const { explore: EXPLORE, numbers: NUMBERS, sources: SOURCES, journey: JOURNEY } = PLAN;

/** A relative path with `.` and `..` resolved; a `..` with nothing left to climb stays in front. */
function normal(p: string): string {
  const stack: string[] = [];
  for (const s of p.split("/")) {
    if (s === ".." && stack.length && stack[stack.length - 1] !== "..") stack.pop();
    else if (s && s !== ".") stack.push(s);
  }
  return stack.join("/");
}

/**
 * A path in the plan's folder (every path the plan's data and model name is one) as a path in the
 * repository. `..` climbs out of the plan to the shared code: ../../packages/engine/src/physics.ts.
 */
export function inRepo(file: string): string {
  return normal(`plans/${PLAN.id}/${file}`) + (file.endsWith("/") ? "/" : "");
}

/** The commit this build was made from (tools/deploy.sh passes it), when there is one. */
const BUILD = process.env.PHOSPHOROS_BUILD ?? process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

/**
 * A file of the plan (a path in its folder, like data/assumptions.yaml), as a GitHub link,
 * optionally to a line. A line number is right only in the commit the site was built from, so line
 * links pin to it; main moves on. `pin` pins a link without a line too, for a file that must match
 * what the page shows, like a figure's code.
 */
export function repoUrl(file: string, line?: number, pin = line !== undefined): string {
  const kind = file.endsWith("/") || !/\.[a-z]+$/.test(file) ? "tree" : "blob";
  const ref = pin && BUILD ? BUILD : BRANCH;
  return `${REPO}/${kind}/${ref}/${inRepo(file).replace(/\/$/, "")}${line ? `#L${line}` : ""}`;
}

export function editUrl(file: string): string {
  return `${REPO}/edit/${BRANCH}/${inRepo(file)}`;
}

/** The share card of a page, rendered by tools/assets.ts into web/public/og/. */
export function cardFor(href: string): string {
  return `/og/${href.replace(/^\//, "").replaceAll("/", "-") || "home"}.jpg`;
}

/** Where a Markdown link from a document should go on the site, or null to leave it as written. */
export function routeFor(href: string, fromDoc: string): string | null {
  if (/^(https?:|mailto:|#)/.test(href)) return null;
  const [rawPath, hash] = href.split("#");
  const dir = fromDoc.split("/").slice(0, -1).join("/");
  const target = normal(`${dir}/${(rawPath ?? "").split("?")[0]}`);
  const anchor = hash ? `#${hash}` : "";
  if (target === "docs/README.md") return `/${anchor}`;
  if (target === "docs/technologies/README.md") return `/technologies${anchor}`;
  const tech = /^docs\/technologies\/([a-z0-9-]+)\.md$/.exec(target);
  if (tech) return `/technologies/${tech[1]}${anchor}`;
  const doc = /^docs\/([a-z0-9-]+)\.md$/.exec(target);
  if (doc) return `/${doc[1]}${anchor}`;
  // Anything else in the repository: code, data, the licence. A line anchor pins to the build.
  const line = /^L(\d+)$/.exec(hash ?? "");
  return line ? repoUrl(target, Number(line[1])) : `${repoUrl(target)}${anchor}`;
}
