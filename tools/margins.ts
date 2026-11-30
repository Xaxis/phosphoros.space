/**
 * How far each assumption of a plan can move before the plan breaks, and what named what-ifs cost.
 *
 *   node tools/margins.ts           recompute every plan's data/margins.json (or --plan ID's)
 *   node tools/margins.ts --check   fail if one was computed from other model sources
 *
 * For every input with a `range:` (the Explorer's sliders), this walks out from the plan's value in
 * each direction, in the Explorer's own slider scale, until a check that passes in the plan fails or
 * the model cannot run; then it bisects to the edge. Each input moves alone, everything else as
 * planned. It runs the whole model a few hundred times, so the result is cached under a hash of the
 * model's code and data: tools/docs.ts recomputes it only when they change.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadInputs } from "@phosphoros/engine/load";
import { loadPlan, type PlanModel, plansFor, REPO } from "@phosphoros/engine/plans";
import type { Input, Registry } from "@phosphoros/engine/registry";

export interface Edge {
  /** The last value, in SI, at which the plan still holds. */
  holds: number;
  /** The first value tried at which it breaks, and how: the checks that fail, or the model's error. */
  breaks: number;
  fails: string[];
  error?: string;
}

export interface Margin {
  id: string;
  plan: number;
  /** Null when the plan holds all the way to that end of the range. */
  below: Edge | null;
  above: Edge | null;
}

export interface Scenario {
  id: string;
  label: string;
  set: Record<string, number>;
  /** The simulated Earth-like date and its slack (days before the deadline), and what newly fails. */
  earthLike?: number;
  slack?: number;
  fails: string[];
  error?: string;
}

export interface Margins {
  hash: string;
  inputs: Margin[];
  scenarios: Scenario[];
}

export const MARGINS_FILE = "data/margins.json";

/** A what-if a plan names in its tools.ts: inputs set together, from the plan as computed. */
export type What = { id: string; label: string; set: Record<string, number> };

/** Every file a plan's numbers depend on, in the repository: its inputs, its model, the engine. */
function sources(plan: PlanModel): string[] {
  const walk = (dir: string): string[] =>
    readdirSync(path.join(REPO, dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );
  const at = path.relative(REPO, plan.root);
  return [
    `${at}/data/constants.yaml`,
    `${at}/data/assumptions.yaml`,
    ...walk(`${at}/model`).filter((f) => f.endsWith(".ts")),
    ...(existsSync(path.join(plan.root, "tools.ts")) ? [`${at}/tools.ts`] : []),
    ...walk("packages/engine/spectra"),
    ...walk("packages/engine/src").filter((f) => f.endsWith(".ts")),
    "tools/margins.ts",
  ].sort();
}

export function marginsHash(plan: PlanModel): string {
  const h = createHash("sha256");
  for (const f of sources(plan))
    h.update(f)
      .update("\0")
      .update(readFileSync(path.join(REPO, f)));
  return h.digest("hex").slice(0, 16);
}

export function readMargins(plan: PlanModel): Margins | undefined {
  const file = path.join(plan.root, MARGINS_FILE);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Margins) : undefined;
}

/** The Explorer's slider scale: logarithmic when the range spans more than a factor of four. */
function scale(q: Input) {
  const [lo, hi] = q.range as [number, number];
  const log = hi / lo > 4;
  return {
    t: (v: number) => (log ? Math.log(v / lo) / Math.log(hi / lo) : (v - lo) / (hi - lo)),
    v: (t: number) => (log ? lo * (hi / lo) ** t : lo + t * (hi - lo)),
  };
}

export async function computeMargins(model: PlanModel): Promise<Margins> {
  const { compute } = model;
  const base = loadInputs(model.root);
  const plan = compute(base);
  const passing = [...plan.checks.values()].filter((c) => c.pass).map((c) => c.id);
  const variant = (
    set: Record<string, number>,
  ): { r?: Registry; fails: string[]; error?: string } => {
    const inputs = new Map(base);
    for (const [id, value] of Object.entries(set)) {
      const q = inputs.get(id);
      if (!q) throw new Error(`margins: unknown input ${id}`);
      inputs.set(id, { ...q, value });
    }
    try {
      const r = compute(inputs);
      return { r, fails: passing.filter((id) => !r.checks.get(id)?.pass) };
    } catch (e) {
      return { fails: [], error: (e as Error).message };
    }
  };
  const broken = (x: { fails: string[]; error?: string }) => x.fails.length > 0 || !!x.error;

  const inputs: Margin[] = [];
  for (const q of base.values()) {
    if (!q.range) continue;
    const s = scale(q);
    const t0 = s.t(q.value);
    const edge = (dir: -1 | 1): Edge | null => {
      // Walk out in sixteenths of the slider, then halve the gap eight times: to about 0.02%.
      let good = t0;
      let bad: number | undefined;
      let at: ReturnType<typeof variant> | undefined;
      for (let t = t0 + dir / 16; dir < 0 ? t > -1e-9 : t < 1 + 1e-9; t += dir / 16) {
        const x = variant({ [q.id]: s.v(Math.min(1, Math.max(0, t))) });
        if (broken(x)) {
          bad = Math.min(1, Math.max(0, t));
          at = x;
          break;
        }
        good = t;
      }
      if (bad === undefined || !at) {
        const end = dir < 0 ? 0 : 1;
        if (Math.abs(good - end) > 1e-9) {
          const x = variant({ [q.id]: s.v(end) });
          if (!broken(x)) return null;
          bad = end;
          at = x;
        } else return null;
      }
      for (let i = 0; i < 8; i++) {
        const mid = (good + bad) / 2;
        const x = variant({ [q.id]: s.v(mid) });
        if (broken(x)) {
          bad = mid;
          at = x;
        } else good = mid;
      }
      return { holds: s.v(good), breaks: s.v(bad), fails: at.fails, error: at.error };
    };
    inputs.push({ id: q.id, plan: q.value, below: edge(-1), above: edge(1) });
  }

  // The simulated Earth-like date and its slack, for a plan whose model has a simulation.
  const what = ({ id, label, set }: What): Scenario => {
    const x = variant(set);
    return {
      id,
      label,
      set,
      earthLike: x.r?.derived.get("traj-earth-like")?.value,
      slack: x.r?.derived.get("traj-slack-days")?.value,
      fails: x.fails,
      error: x.error,
    };
  };
  const extra = path.join(model.root, "tools.ts");
  const whats: (r: Registry) => What[] = existsSync(extra)
    ? ((await import(pathToFileURL(extra).href)).scenarios ?? (() => []))
    : () => [];
  const scenarios: Scenario[] = [
    what({ id: "plan", label: "The plan", set: {} }),
    ...whats(plan).map(what),
  ];
  return { hash: marginsHash(model), inputs, scenarios };
}

export function writeMargins(plan: PlanModel, m: Margins): void {
  writeFileSync(path.join(plan.root, MARGINS_FILE), `${JSON.stringify(m, null, 2)}\n`);
}

if (import.meta.main) {
  for (const id of plansFor(process.argv.slice(2), "every")) {
    const plan = await loadPlan(id);
    const file = `plans/${id}/${MARGINS_FILE}`;
    if (process.argv.includes("--check")) {
      if (readMargins(plan)?.hash !== marginsHash(plan)) {
        console.error(`${file} is stale: run pnpm docs`);
        process.exit(1);
      }
      console.log(`${file} is current.`);
    } else {
      const t = performance.now();
      const m = await computeMargins(plan);
      writeMargins(plan, m);
      console.log(
        `${file} written: ${m.inputs.length} inputs, ${m.scenarios.length} scenarios, ${((performance.now() - t) / 1000).toFixed(1)} s.`,
      );
    }
  }
}
