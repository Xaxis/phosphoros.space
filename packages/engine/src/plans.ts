/**
 * The plans in this repository: one folder per world under plans/, each holding a plan.ts, its
 * data/, docs/ and model/. Commands use this to find the plan they act on. Node only.
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DEFAULT_PLAN } from "./default.ts";
import type { Input, Registry } from "./registry.ts";

export { DEFAULT_PLAN };

/** The repository: the nearest folder up from this file holding pnpm-workspace.yaml. */
function findRepo(): string {
  let dir = import.meta.dirname;
  while (!existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
    const up = path.dirname(dir);
    if (up === dir) throw new Error("plans: no pnpm-workspace.yaml above the engine");
    dir = up;
  }
  return dir;
}

export const REPO = findRepo();
export const PLANS = path.join(REPO, "plans");

/** Every plan's id: the folders under plans/ that hold a plan.ts. */
export function planIds(): string[] {
  return readdirSync(PLANS, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(path.join(PLANS, e.name, "plan.ts")))
    .map((e) => e.name)
    .sort();
}

/** A plan's folder. Throws, listing the plans, for an id that is not one. */
export function planRoot(id: string): string {
  if (!planIds().includes(id))
    throw new Error(`no plan "${id}"; the plans are ${planIds().join(", ")}`);
  return path.join(PLANS, id);
}

/** The id of the plan whose folder holds `dir`, if any. */
export function planAt(dir: string): string | undefined {
  const rel = path.relative(PLANS, path.resolve(dir));
  const id = rel.split(path.sep)[0];
  return id && !rel.startsWith("..") && planIds().includes(id) ? id : undefined;
}

/**
 * The plans a command acts on: every `--plan ID` it was given; else the plan it was run in (pnpm
 * runs scripts from the repository root, so its INIT_CWD says where the reader was); else `every`
 * plan, or the default plan when the command acts on one.
 */
export function plansFor(argv: string[], when: "every" | "one"): string[] {
  const named = argv.flatMap((a, i) => (argv[i - 1] === "--plan" ? [a] : []));
  for (const id of named) planRoot(id);
  if (named.length) return named;
  const here = planAt(process.env.INIT_CWD ?? process.cwd());
  if (here) return [here];
  return when === "every" ? planIds() : [DEFAULT_PLAN];
}

/** The arguments left once `--plan ID` pairs are taken out. */
export function withoutPlan(argv: string[]): string[] {
  return argv.filter((a, i) => a !== "--plan" && argv[i - 1] !== "--plan");
}

/** A plan's model, loaded from its model/index.ts. */
export interface PlanModel {
  id: string;
  root: string;
  compute: (inputs: Map<string, Input>) => Registry;
}

export async function loadPlan(id: string): Promise<PlanModel> {
  const root = planRoot(id);
  const { compute } = (await import(
    pathToFileURL(path.join(root, "model", "index.ts")).href
  )) as Pick<PlanModel, "compute">;
  return { id, root, compute };
}
