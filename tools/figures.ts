/**
 * Writes every figure of a plan as a static SVG to plans/<id>/figures/svg/<figure>.svg, for GitHub
 * and anyone reading the docs outside the site. The site draws the same components live; these
 * files are copies.
 *
 *   pnpm figures                 write every plan's SVGs (or only --plan ID's)
 *   pnpm figures --check         fail if any SVG is missing or out of date with the model
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadContent } from "@phosphoros/engine/content";
import { loadInputs } from "@phosphoros/engine/load";
import { loadPlan, plansFor, REPO } from "@phosphoros/engine/plans";
import { figureSvg } from "@phosphoros/figures/render";
import type { FigureDef } from "@phosphoros/figures/types";

const CHECK = process.argv.includes("--check");
const stale: string[] = [];
const done: string[] = [];

for (const id of plansFor(process.argv.slice(2), "every")) {
  const plan = await loadPlan(id);
  const index = path.join(plan.root, "figures", "src", "index.ts");
  const FIGURES: Record<string, FigureDef> = existsSync(index)
    ? (await import(pathToFileURL(index).href)).FIGURES
    : {};
  const out = path.join(plan.root, "figures", "svg");
  const r = plan.compute(loadInputs(plan.root));
  const content = loadContent(plan.root);
  mkdirSync(out, { recursive: true });

  for (const [fid, def] of Object.entries(FIGURES)) {
    const file = path.join(out, `${fid}.svg`);
    const text = figureSvg(def, { r, content });
    if (CHECK) {
      if (!existsSync(file) || readFileSync(file, "utf8") !== text)
        stale.push(path.relative(REPO, file));
    } else writeFileSync(file, text);
  }

  // A figure that no longer exists leaves no orphan behind.
  for (const f of readdirSync(out)) {
    if (f.endsWith(".svg") && !FIGURES[f.slice(0, -4)]) {
      if (CHECK) stale.push(`${path.relative(REPO, path.join(out, f))} (no such figure)`);
      else rmSync(path.join(out, f));
    }
  }
  done.push(`${id} (${Object.keys(FIGURES).length})`);
}

if (stale.length) {
  console.error(`Out of date (run pnpm figures): ${stale.join(", ")}`);
  process.exit(1);
}
console.log(`${CHECK ? "Figures are current" : "Wrote figures"}: ${done.join(", ")}.`);
