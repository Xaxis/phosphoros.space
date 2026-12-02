/**
 * Lets Node run the site's and the figures' code outside Next:
 *   - Node strips TypeScript types itself but not JSX, so .tsx files are compiled with sucrase.
 *   - The site reaches its plan through the alias @phosphoros/plan, which each plan's app sets in
 *     next.config.ts and tsconfig.json. Here it means the plan the command runs in:
 *     PHOSPHOROS_PLAN if set, else the plan folder holding the working directory.
 * Used as: node --import <repo>/tools/lib/register.ts SCRIPT
 */
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { planAt, planRoot } from "@phosphoros/engine/plans";
import { transform } from "sucrase";

/** The alias's entries, as in every app's next.config.ts: the plan's config, model and figures. */
const PLAN_ALIAS: Record<string, string> = {
  "@phosphoros/plan": "plan.ts",
  "@phosphoros/plan/model": "model/index.ts",
  "@phosphoros/plan/figures": "figures/src/index.ts",
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    const file = PLAN_ALIAS[specifier];
    if (!file) return nextResolve(specifier, context);
    const id = process.env.PHOSPHOROS_PLAN ?? planAt(process.cwd());
    if (!id) throw new Error(`${specifier}: run from a plan's folder, or set PHOSPHOROS_PLAN`);
    return { url: pathToFileURL(path.join(planRoot(id), file)).href, shortCircuit: true };
  },
  load(url, context, nextLoad) {
    if (!url.startsWith("file:") || !url.endsWith(".tsx")) return nextLoad(url, context);
    const file = fileURLToPath(url);
    const { code } = transform(readFileSync(file, "utf8"), {
      transforms: ["typescript", "jsx"],
      jsxRuntime: "automatic",
      production: true,
      filePath: file,
    });
    return { format: "module", source: code, shortCircuit: true };
  },
});
