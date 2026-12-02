/**
 * The plan's model, run once per build from its data/. Server only: it reads files. Pages take
 * every number, table and check from here, so nothing on the site is typed by hand.
 */
import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { type Content, loadContent } from "@phosphoros/engine/content";
import { loadInputs, sourceLines } from "@phosphoros/engine/load";
import type { Quantity, Registry } from "@phosphoros/engine/registry";
import { compute } from "@phosphoros/plan/model";

/**
 * The plan's folder: the nearest one up from the working directory holding a plan.ts. Next builds
 * and serves the site from the plan's web/, and a bundle hides where this file lives.
 */
function findRoot(): string {
  let dir = process.cwd();
  while (!existsSync(path.join(/*turbopackIgnore: true*/ dir, "plan.ts"))) {
    const up = path.dirname(dir);
    if (up === dir) throw new Error("model: no plan.ts above the working directory");
    dir = up;
  }
  return dir;
}

const ROOT = findRoot();

let cached: {
  r: Registry;
  content: Content;
  where: Map<string, { file: string; line: number }>;
} | null = null;

export function model() {
  if (!cached) {
    const r = compute(loadInputs(ROOT));
    cached = { r, content: loadContent(ROOT), where: sourceLines(ROOT, r) };
  }
  return cached;
}

export function quantity(id: string): Quantity {
  return model().r.get(id);
}

/** The file in the plan and the line that define a number, series or check. */
export function definedAt(id: string): { file: string; line: number } {
  const { r, where } = model();
  const input = r.inputs.get(id);
  if (input) return { file: input.file, line: input.line };
  return where.get(id) ?? { file: "model/index.ts", line: 1 };
}

/** A file in the plan's folder. */
export function readPlanFile(rel: string): string {
  return readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, rel), "utf8");
}
