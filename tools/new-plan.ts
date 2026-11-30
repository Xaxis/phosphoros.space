/**
 * Starts a new plan: plans/<id>/ with its config, data, a first model, a problem page, one figure, a
 * test and a site that builds. The first model is the one every plan starts from: how far the world
 * is from Earth-like today, from four measured facts about it (its orbit, its Bond albedo, its mean
 * surface temperature and pressure) and the fact sheet they come from. Everything after that is the
 * plan's own: see plans/README.md.
 *
 *   node tools/new-plan.ts --id mars --name Pyroeis --world Mars --domain pyroeis.space \
 *     --tagline "..." --description "..." --mark "#ffe7d1,#e2734a,#93321d" \
 *     --orbit 227.956e9 --albedo 0.250 --temp 214 --pressure 636 \
 *     --source nasa-mars-factsheet --source-title "Mars Fact Sheet" \
 *     --source-authors "Williams, D. R. (NASA Goddard Space Flight Center, NSSDCA)" \
 *     --source-year 2025 --source-url https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html \
 *     --checked 2026-11-30
 *
 * Numbers are SI (metres, kelvin, pascals) and keep the significant figures they are typed with.
 * Then: pnpm install, pnpm run docs --plan <id>, pnpm figures --plan <id>, and (in a browser, so under
 * heavy) pnpm assets --plan <id> for the share cards and icons. It also registers the plan's site in
 * the verify skill's feature map config.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { DEFAULT_PLAN, PLANS, planIds, planRoot, REPO } from "@phosphoros/engine/plans";
import { parse, stringify } from "yaml";

const TEXT = [
  "id",
  "name",
  "world",
  "domain",
  "tagline",
  "description",
  "mark",
  "orbit",
  "albedo",
  "temp",
  "pressure",
  "source",
  "source-title",
  "source-authors",
  "source-year",
  "source-url",
  "checked",
] as const;
const { values } = parseArgs({
  options: Object.fromEntries([
    ...TEXT.map((k) => [k, { type: "string" }] as const),
    ["port", { type: "string" }],
    ["vercel", { type: "string" }],
  ]),
});
const missing = TEXT.filter((k) => !values[k]);
if (missing.length) {
  console.error(
    `new-plan: missing --${missing.join(", --")}. See the usage at the top of tools/new-plan.ts.`,
  );
  process.exit(2);
}
const arg = (k: (typeof TEXT)[number]) => values[k] as string;

const id = arg("id");
if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error(`--id ${id}: lowercase words joined by hyphens`);
if (existsSync(path.join(PLANS, id))) throw new Error(`plans/${id} exists already`);
const world = arg("world");
const name = arg("name");
const mark = arg("mark")
  .split(",")
  .map((c) => c.trim());
if (mark.length !== 3 || !mark.every((c) => /^#[0-9a-f]{6}$/i.test(c)))
  throw new Error("--mark: three colours, #rrggbb, from the bright centre out");
if (!/^\d{4}-\d{2}-\d{2}$/.test(arg("checked"))) throw new Error("--checked: YYYY-MM-DD");

/** A measured number as typed, with the significant figures it was typed with. */
function measured(flag: (typeof TEXT)[number]): { value: number; sig: number } {
  const text = arg(flag);
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`--${flag} ${text}: a positive number`);
  const mantissa = (text.split(/e/i)[0] ?? "").replace(/^[+-]/, "");
  let digits = mantissa.replace(".", "").replace(/^0+/, "");
  // Without a decimal point, trailing zeros only place the number.
  if (!mantissa.includes(".")) digits = digits.replace(/0+$/, "");
  return { value, sig: Math.max(1, digits.length) };
}

const used = planIds().map((p) => readFileSync(path.join(planRoot(p), "plan.ts"), "utf8"));
const ports = used.flatMap((t) => [...t.matchAll(/port: (\d+)/g)].map((m) => Number(m[1])));
const port = Number(values.port ?? Math.max(3416, ...ports) + 1);
const repo = (() => {
  const url = execFileSync("git", ["config", "--get", "remote.origin.url"], { cwd: REPO })
    .toString()
    .trim();
  return url.replace(/^git@github\.com:/, "https://github.com/").replace(/\.git$/, "");
})();
const vercel = values.vercel ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const root = path.join(PLANS, id);
const venus = planRoot(DEFAULT_PLAN);
const files: Record<string, string> = {};
const json = (x: unknown) => `${JSON.stringify(x, null, 2)}\n`;
/** A YAML file: its comment header, then the data. */
const yaml = (header: string, data: unknown) =>
  `${header
    .trim()
    .split("\n")
    .map((l) => `# ${l}`.trimEnd())
    .join("\n")}\n\n${stringify(data, { lineWidth: 100 })}`;
const constant = (
  value: number,
  unit: string,
  label: string,
  source: string,
  sig: number,
  extra: Record<string, string> = {},
) => ({
  value,
  unit,
  ...("show" in extra ? { show: extra.show } : {}),
  label,
  basis: "physics",
  source: [source],
  sig,
  ...("note" in extra ? { note: extra.note } : {}),
});

// --- Config -------------------------------------------------------------------------------------
files["plan.ts"] = `/**
 * ${name}: the plan to make ${world} Earth-like, served at ${arg("domain")}. The shared site, the
 * tools and the deploy read everything they need to know about the plan from here.
 */
import type { Plan } from "@phosphoros/site/plan";

export const PLAN = {
  id: ${JSON.stringify(id)},
  name: ${JSON.stringify(name)},
  world: ${JSON.stringify(world)},
  domain: ${JSON.stringify(arg("domain"))},
  repo: ${JSON.stringify(repo)},
  vercel: ${JSON.stringify(vercel)},
  port: ${port},
  tagline: ${JSON.stringify(arg("tagline"))},
  description: ${JSON.stringify(arg("description"))},
  mark: ${JSON.stringify(mark)},
  sections: [
    {
      slug: "problem",
      href: "/problem",
      doc: "docs/problem.md",
      title: "The Problem",
      nav: "Problem",
      description: ${JSON.stringify(`How far ${world} is from Earth-like today, in measured facts and the numbers the model computes from them.`)},
    },
  ],
  home: { href: "/", doc: "docs/README.md", title: ${JSON.stringify(name)}, description: "" },
  techIndex: {
    href: "/technologies",
    doc: "docs/technologies/README.md",
    title: "Technologies",
    description: "The inventions the plan needs, each labelled.",
    eyebrow: "Inventions",
  },
  numbers: {
    href: "/numbers",
    title: "Every number",
    description: ${JSON.stringify(`Every number ${name} publishes: its value, basis, formula, inputs and the line of code or data that defines it.`)},
  },
  sources: {
    href: "/sources",
    title: "Sources",
    description: ${JSON.stringify(`Every source ${name} cites, with the date its link was last checked.`)},
  },
  nav: [
    { href: "/problem", label: "Problem" },
    { href: "/numbers", label: "Numbers" },
    { href: "/sources", label: "Sources" },
  ],
  pages: [
    { href: "/problem", label: "The Problem" },
    { href: "/numbers", label: "Every number" },
    { href: "/sources", label: "Sources" },
  ],
  places: {},
} satisfies Plan;
`;

files["package.json"] = json({
  name: `@phosphoros/${id}`,
  version: "0.0.0",
  private: true,
  type: "module",
  description: `${name}, the plan to make ${world} Earth-like: its config, data, model, documents, figures and tests. The site is web/.`,
  exports: {
    ".": "./plan.ts",
    "./model": "./model/index.ts",
    "./model/*": "./model/*.ts",
    "./figures": "./figures/src/index.ts",
    "./figures/*": "./figures/src/*.tsx",
  },
  scripts: { typecheck: "tsc --noEmit", test: "node --test test/*.test.ts" },
  dependencies: {
    "@phosphoros/engine": "workspace:*",
    "@phosphoros/figures": "workspace:*",
    "@phosphoros/site": "workspace:*",
  },
  peerDependencies: { react: "19.3.1" },
  devDependencies: {
    "@types/node": "24.19.0",
    "@types/react": "^19.3.0",
    react: "19.3.1",
    "react-dom": "19.3.1",
    typescript: "7.0.2",
  },
});

const tsconfig = JSON.parse(readFileSync(path.join(venus, "tsconfig.json"), "utf8"));
files["tsconfig.json"] = json({
  ...tsconfig,
  include: ["plan.ts", "model", "figures/src", "test"],
});

// --- Data ---------------------------------------------------------------------------------------
const orbit = measured("orbit");
const albedo = measured("albedo");
const temp = measured("temp");
const pressure = measured("pressure");
const fact = arg("source");

files["data/constants.yaml"] = `${yaml(
  `Physical constants and measured facts. Every number here is established physics or measurement,
not a choice: change one only with a better measurement and a source.

Each entry:  value (SI), unit (SI, see packages/engine/src/format.ts), label, basis, source (keys in
sources.yaml), optional show (display unit), sig (significant figures), note.
Choices the plan makes live in assumptions.yaml.`,
  {
    "stefan-boltzmann": constant(
      5.670374419e-8,
      "W m-2 K-4",
      "Stefan-Boltzmann constant",
      "codata-2018",
      4,
    ),
    "sun-luminosity": constant(3.828e26, "W", "The Sun's luminosity", "iau-2015-nominal", 4),
    au: constant(1.495978707e11, "m", "Astronomical unit", "iau-2012-au", 10, { show: "km" }),
    "earth-surface-temp": constant(
      288,
      "K",
      "Earth's mean surface temperature",
      "nasa-earth-factsheet",
      3,
    ),
    "earth-sea-level-pressure": constant(
      101325,
      "Pa",
      "Earth's sea-level pressure",
      "codata-2018",
      3,
      { show: "bar" },
    ),
    [`${id}-orbit`]: constant(
      orbit.value,
      "m",
      `${world} orbital radius (semi-major axis)`,
      fact,
      orbit.sig,
      { show: "AU" },
    ),
    [`${id}-bond-albedo`]: constant(albedo.value, "1", `${world} Bond albedo`, fact, albedo.sig, {
      show: "%",
    }),
    [`${id}-surface-temp`]: constant(
      temp.value,
      "K",
      `${world} mean surface temperature`,
      fact,
      temp.sig,
    ),
    [`${id}-surface-pressure`]: constant(
      pressure.value,
      "Pa",
      `${world} mean surface pressure`,
      fact,
      pressure.sig,
    ),
  },
)}`;

files["data/assumptions.yaml"] = yaml(
  `The choices the plan makes: sizes, counts, dates and the inventions it assumes. Each entry is written
like a constant in constants.yaml, with basis precedent, invented or design choice, and a range: for
one a reader may move in the Explorer. None yet.`,
  {},
);

// The plan's sources: the fact sheet its world's numbers come from, and the four it shares with
// every plan, as the Venus plan last checked them.
const shared = (
  parse(readFileSync(path.join(venus, "data/sources.yaml"), "utf8")) as {
    id: string;
  }[]
).filter((s) =>
  ["nasa-earth-factsheet", "iau-2015-nominal", "iau-2012-au", "codata-2018"].includes(s.id),
);
files["data/sources.yaml"] = yaml(
  `Every source ${name} cites. Ids are referenced by \`source:\` in constants.yaml and assumptions.yaml,
by \`sources:\` in the other data files, and as [label](sources.md#id) in docs/.

  kind:     data | paper | book | report | news | law | web
  checked:  the date someone last opened the link and confirmed it says what we cite it for
  note:     what we use it for, and any caveat a reader should know`,
  [
    {
      id: fact,
      kind: "data",
      title: arg("source-title"),
      authors: arg("source-authors"),
      year: Number(arg("source-year")),
      url: arg("source-url"),
      checked: arg("checked"),
      note: `${world}'s orbit, Bond albedo, mean surface temperature and mean surface pressure.`,
    },
    ...shared,
  ],
);

const empty: [string, string, unknown][] = [
  [
    "technologies",
    "The plan's inventions, each with its page in docs/technologies/. None yet.",
    [],
  ],
  [
    "timeline",
    "The plan's workstreams and milestones, with dates from the model. None yet.",
    { lanes: [], rows: [], critical_path: "" },
  ],
  [
    "experiments",
    "The experiments that prove or kill each invention before the plan relies on it. None yet.",
    { experiments: [], fallback: "" },
  ],
  [
    "risks",
    "What could go wrong, and how the plan is governed. None yet.",
    { risks: [], governance: "" },
  ],
  [
    "missions",
    "The real missions whose data the plan uses. None yet.",
    { checked: arg("checked"), missions: [], note: "" },
  ],
  [
    "literature",
    `Earlier proposals to change ${world}, and what the plan takes from each. None yet.`,
    [],
  ],
  [
    "corrections",
    "Every published number that changed, with its before values and the reason, and every open problem\n(a failing check). None yet.",
    [],
  ],
  [
    "world",
    `${world} against Earth, for the docs' tables. None yet.`,
    { baseline: [], facts: [], finish: [] },
  ],
];
for (const [file, header, data] of empty) files[`data/${file}.yaml`] = yaml(header, data);

// --- Model --------------------------------------------------------------------------------------
files["model/index.ts"] = `/**
 * The whole model: compute(inputs) runs every module in order and returns every derived number,
 * series and check. Pure: it reads only the inputs it is handed, so it runs the same in the CLI,
 * the site's build and the reader's browser.
 */
import { type Input, Registry } from "@phosphoros/engine/registry";
import { world } from "./world.ts";

export const MODULES = [world];

export function compute(inputs: Map<string, Input>): Registry {
  const r = new Registry(inputs);
  for (const m of MODULES) m(r);
  return r;
}
`;

files["model/world.ts"] =
  `/** ${world} today against Earth: the sunlight it gets, the temperature it would have with no air, and the gaps to close. */
import type { Registry } from "@phosphoros/engine/registry";

export function world(r: Registry) {
  const { v } = r.in("model/world.ts");

  // Sunlight thins with the square of the distance from the Sun.
  r.q(
    "earth-insolation",
    { label: "Sunlight at Earth, per square metre facing the Sun", unit: "W/m2", sig: 4, formula: "L☉ / (4π AU²)" },
    () => v("sun-luminosity") / (4 * Math.PI * v("au") ** 2),
  );
  r.q(
    "${id}-insolation",
    { label: "Sunlight at ${world}, per square metre facing the Sun", unit: "W/m2", sig: 4, formula: "L☉ / (4π a²)" },
    () => v("sun-luminosity") / (4 * Math.PI * v("${id}-orbit") ** 2),
  );
  // With no air, the world radiates from its whole surface what its disk absorbs.
  r.q(
    "${id}-blackbody-temp",
    { label: "${world}'s temperature with no air (black body)", unit: "K", sig: 4, formula: "(S (1 − A) / 4σ)^¼" },
    () => ((v("${id}-insolation") * (1 - v("${id}-bond-albedo"))) / (4 * v("stefan-boltzmann"))) ** 0.25,
  );
  r.q(
    "${id}-greenhouse",
    { label: "Warming ${world}'s air adds today", unit: "K", formula: "T_surface − T_black body" },
    () => v("${id}-surface-temp") - v("${id}-blackbody-temp"),
  );
  r.q(
    "${id}-warming-needed",
    { label: "Warming ${world} needs to match Earth's mean", unit: "K", formula: "T_Earth − T_surface" },
    () => v("earth-surface-temp") - v("${id}-surface-temp"),
  );
  r.q(
    "${id}-pressure-share",
    { label: "${world}'s surface pressure as a share of Earth's", unit: "1", show: "%", sig: 2, formula: "p / p_Earth" },
    () => v("${id}-surface-pressure") / v("earth-sea-level-pressure"),
  );
}
`;

files["test/model.test.ts"] =
  `/** ${name}'s model: the numbers it computes keep the physics they claim to. */
import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { loadInputs } from "@phosphoros/engine/load";
import { compute } from "../model/index.ts";

const r = compute(loadInputs(path.join(import.meta.dirname, "..")));
const v = (q: string) => r.get(q).value;

test("sunlight falls with the square of the distance from the Sun", () => {
  const ratio = v("${id}-insolation") / v("earth-insolation");
  assert.ok(Math.abs(ratio * (v("${id}-orbit") / v("au")) ** 2 - 1) < 1e-12, \`\${ratio}\`);
});

test("with no air, ${world} radiates exactly what it absorbs", () => {
  const absorbed = (v("${id}-insolation") * (1 - v("${id}-bond-albedo"))) / 4;
  const radiated = v("stefan-boltzmann") * v("${id}-blackbody-temp") ** 4;
  assert.ok(Math.abs(radiated / absorbed - 1) < 1e-12, \`\${radiated} against \${absorbed}\`);
});

test("the gaps add up: black body, plus the air's warming, plus what is needed, is Earth", () => {
  const sum = v("${id}-blackbody-temp") + v("${id}-greenhouse") + v("${id}-warming-needed");
  assert.ok(Math.abs(sum - v("earth-surface-temp")) < 1e-9, \`\${sum}\`);
});
`;

// --- Figure -------------------------------------------------------------------------------------
files["figures/src/index.ts"] =
  `/** Every figure, by id. Docs place them with <!-- figure:id -->; the site draws them live. */
import type { FigureDef } from "@phosphoros/figures/types";
import { temperatures } from "./temperatures.tsx";

export type { FigureContext, FigureDef } from "@phosphoros/figures/types";

// biome-ignore lint/suspicious/noExplicitAny: each figure has its own props
export const FIGURES: Record<string, FigureDef<any>> = Object.fromEntries(
  [temperatures].map((f) => [f.id, f]),
);
`;

files["figures/src/temperatures.tsx"] =
  `/** ${world}'s temperatures against Earth's: with no air, today, and the Earth-like target. */
import { hbar } from "@phosphoros/figures/charts-kit";
import { Frame, linear, show, ticks, W } from "@phosphoros/figures/kit";
import type { FigureDef } from "@phosphoros/figures/types";

interface Bar {
  id: string;
  label: string;
  value: number;
  text: string;
  earth?: boolean;
}

interface Props {
  bars: Bar[];
  needed: string;
}

const M = { l: 250, r: 70, t: 24, b: 52 };
const ROW = 40;
const BAR = 22;

function Temperatures({ bars, needed }: Props) {
  const H = M.t + bars.length * ROW + M.b;
  const top = Math.max(...bars.map((b) => b.value));
  const x = linear([0, top * 1.05], [M.l, W - M.r]);
  const bottom = H - M.b;
  return (
    <Frame
      id="temperatures"
      title="${world}'s temperatures against Earth's"
      desc={\`\${bars.map((b) => \`\${b.label}: \${b.text}\`).join(". ")}. An Earth-like ${world} needs \${needed} more.\`}
      height={H}
    >
      {ticks(0, top * 1.05, 6).map((t) => (
        <g key={t}>
          <line className="f-grid" x1={x(t)} x2={x(t)} y1={M.t} y2={bottom} />
          <text className="f-tick" x={x(t)} y={bottom + 18} textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <line className="f-axis" x1={M.l} x2={M.l} y1={M.t} y2={bottom} />
      <text className="f-note" x={M.l} y={bottom + 40}>
        Temperature in kelvin
      </text>
      {bars.map((b, i) => {
        const mid = M.t + i * ROW + ROW / 2;
        return (
          <g key={b.id}>
            <text className="f-label" x={M.l - 12} y={mid} dy="0.32em" textAnchor="end">
              {b.label}
            </text>
            <path className={b.earth ? "f-accent" : "f-s1"} d={hbar(M.l, x(b.value), mid - BAR / 2, BAR)} />
            <text className="f-num" x={x(b.value) + 8} y={mid} dy="0.32em">
              {b.text}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

export const temperatures: FigureDef<Props> = {
  id: "temperatures",
  title: "${world}'s temperatures against Earth's",
  file: "figures/src/temperatures.tsx",
  build: ({ r }) => {
    const bar = (id: string, label: string, earth = false): Bar => ({
      id,
      label,
      value: r.get(id).value,
      text: show(r, id),
      earth,
    });
    return {
      bars: [
        bar("${id}-blackbody-temp", "${world} with no air"),
        bar("${id}-surface-temp", "${world} today, mean surface"),
        bar("earth-surface-temp", "Earth, mean surface", true),
      ],
      needed: show(r, "${id}-warming-needed"),
    };
  },
  caption: (p) =>
    \`${world}'s air keeps it barely warmer than bare rock would be. An Earth-like ${world} needs \${p.needed} more.\`,
  describe: (p) => ({
    summary: \`Temperatures in kelvin. An Earth-like ${world} needs \${p.needed} more than it has today.\`,
    head: ["Case", "Temperature"],
    rows: p.bars.map((b) => [b.label, b.text]),
  }),
  numbers: (p) => [...p.bars.map((b) => b.id), "${id}-warming-needed"],
  Component: Temperatures,
};
`;

// --- Documents ----------------------------------------------------------------------------------
files["docs/README.md"] = `# ${name}

**${arg("tagline")}**

${arg("description")}

Start with [The Problem](problem.md). Every number on these pages comes from [\`data/\`](../data/)
through the model in [\`model/\`](../model/), every real-world claim cites a [source](sources.md), and
the [ledger](numbers.md) shows how each number is computed.
`;

files["docs/problem.md"] = `# The Problem

${world} is not Earth-like. This page sets out how far it is, in the measured facts the plan starts
from and the few numbers its model computes from them. Every number links to the ledger, which says
where it comes from.

## Sunlight

${world} orbits [x](numbers.md#${id}-orbit) from the Sun, so each square metre facing the Sun gets
[x](numbers.md#${id}-insolation) of sunlight, against [x](numbers.md#earth-insolation) at Earth.

## Temperature

${world} reflects [x](numbers.md#${id}-bond-albedo) of that light. With no air at all it would settle
at [x](numbers.md#${id}-blackbody-temp), where it radiates away what it absorbs. Its mean surface
temperature is [x](numbers.md#${id}-surface-temp), so its air adds
[x](numbers.md#${id}-greenhouse). Earth's mean is [x](numbers.md#earth-surface-temp): an Earth-like
${world} needs [x](numbers.md#${id}-warming-needed) more.

<!-- figure:temperatures -->
![${world}'s temperatures against Earth's](../figures/svg/temperatures.svg)
<!-- /figure -->

## Air

${world}'s mean surface pressure is [x](numbers.md#${id}-surface-pressure),
[x](numbers.md#${id}-pressure-share) of Earth's [x](numbers.md#earth-sea-level-pressure) at sea level.
`;

// --- Site ---------------------------------------------------------------------------------------
const venusWeb = path.join(venus, "web");
files["web/package.json"] = json({
  name: `@phosphoros/${id}-web`,
  version: "0.0.0",
  private: true,
  description: `${arg("domain")}: the ${world} plan's site, the shared site package rendering plans/${id}. Deployed as the Vercel project ${vercel}.`,
  type: "module",
  engines: { node: "24.x" },
  scripts: {
    dev: `next dev --port ${port}`,
    build: "next build",
    start: `next start --port ${port}`,
    typecheck: "next typegen && tsc --noEmit",
  },
  dependencies: {
    "@phosphoros/engine": "workspace:*",
    "@phosphoros/figures": "workspace:*",
    "@phosphoros/site": "workspace:*",
    [`@phosphoros/${id}`]: "workspace:*",
    next: "16.4.6",
    react: "19.3.1",
    "react-dom": "19.3.1",
  },
  devDependencies: {
    "@types/node": "24.19.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    typescript: "7.0.2",
  },
});
// The app's config and tsconfig are the Venus app's, naming this plan's package, without the
// journey's scene: a new plan has none until it draws one (web/journey/scene.ts).
const SCENE = /\n\s*"@phosphoros\/plan\/scene": [^\n]*?"\.\/journey\/scene\.ts"\]?,?/;
const venusConfig = readFileSync(path.join(venusWeb, "next.config.ts"), "utf8");
const venusTsconfig = JSON.parse(readFileSync(path.join(venusWeb, "tsconfig.json"), "utf8"));
delete venusTsconfig.compilerOptions.paths["@phosphoros/plan/scene"];
if (!SCENE.test(venusConfig))
  throw new Error("new-plan: the Venus app's config has no scene alias");
files["web/next.config.ts"] = venusConfig
  .replace(SCENE, "")
  .replace('"@phosphoros/venus",', `"@phosphoros/${id}",`);
files["web/tsconfig.json"] = json(venusTsconfig);
const reexport = (from: string, names = "default, metadata") =>
  `export { ${names} } from "@phosphoros/site/routes/${from}";\n`;
Object.assign(files, {
  "web/app/layout.tsx": reexport("layout", "default, metadata, viewport"),
  "web/app/not-found.tsx": reexport("not-found"),
  "web/app/numbers/page.tsx": reexport("numbers"),
  "web/app/sources/page.tsx": reexport("sources"),
  "web/app/robots.ts": reexport("robots", "default"),
  "web/app/sitemap.ts": reexport("sitemap", "default"),
  "web/app/manifest.ts": reexport("manifest", "default"),
  "web/app/[slug]/page.tsx": `${reexport("section", "default, generateMetadata, generateStaticParams")}
// Route config stays in the route file, where Next reads it: only the plan's own sections exist.
export const dynamicParams = false;
`,
  "web/app/page.tsx": `/** The home page: the plan's README, until the plan has a hero of its own. */
import { DocPage } from "@phosphoros/site/components/DocPage";
import { HOME, TAGLINE } from "@phosphoros/site/lib/site";

export default function Home() {
  return <DocPage file={HOME.doc} current="/" eyebrow={TAGLINE} />;
}
`,
  "web/app/opengraph-image.alt.txt": `${name}: ${arg("tagline")}\n`,
});
// The icon, the share cards and their templates are the Venus plan's, in this plan's name and colours.
const recolour = (text: string) =>
  text
    .replaceAll("#fff4d6", mark[0] as string)
    .replaceAll("#f3c463", mark[1] as string)
    .replaceAll("#d9792f", mark[2] as string)
    .replaceAll("Phosphoros", name);
files["web/app/icon.svg"] = recolour(readFileSync(path.join(venusWeb, "app/icon.svg"), "utf8"));
const page = recolour(readFileSync(path.join(venusWeb, "og-page.html"), "utf8"))
  .replace("in the style of tools/og.html", "in the style of web/og.html")
  .replace(/\n {2}\/\* Venus at the card's corner[^\n]*\n {2}\.venus \{[\s\S]*?\); \}\n/, "\n")
  .replace(/\n {2}<div class="venus"><\/div>/, "")
  .replace(
    "Venus, Earth-like, by 2036. Every number reproducible.",
    `${arg("tagline")} Every number reproducible.`,
  );
files["web/og-page.html"] = page;
// The home card is a page card with the plan's own words, until the plan designs its own.
files["web/og.html"] = page
  .replace("[[where]]", arg("domain"))
  .replace("[[title]]", name)
  .replace("[[line]]", arg("description"))
  .replace("[[foot]]", "An open engineering plan");

// The feature map tells routes apart only by path, so Venus's app holds the route ids and every
// other plan's site is one feature of its own (.claude/skills/verify/features/plans.md).
const featuremap = path.join(REPO, ".claude/skills/verify/featuremap.config.json");
if (existsSync(featuremap)) {
  const fm = JSON.parse(readFileSync(featuremap, "utf8")) as {
    ignore?: string[];
    manual?: Record<string, string>[];
    url?: string;
  };
  const ignore = `plans/${id}/web/app/**`;
  const site = {
    kind: "site",
    label: id,
    entry: `plans/${id}/web/next.config.ts`,
    reach: `pnpm --filter @phosphoros/${id}-web build`,
    area: "plans",
  };
  fm.ignore = [...new Set([...(fm.ignore ?? []), ignore])];
  fm.manual = [...(fm.manual ?? []).filter((m) => !(m.kind === "site" && m.label === id)), site];
  // One entry a line, as the file is written by hand.
  const row = (o: Record<string, string>) =>
    `{ ${Object.entries(o)
      .map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`)
      .join(", ")} }`;
  writeFileSync(
    featuremap,
    `{\n  "ignore": [${fm.ignore.map((g) => JSON.stringify(g)).join(", ")}],\n  "manual": [\n${fm.manual
      .map((m) => `    ${row(m)}`)
      .join(",\n")}\n  ],\n  "url": ${JSON.stringify(fm.url ?? "http://localhost:$PORT")}\n}\n`,
  );
}

for (const [file, text] of Object.entries(files)) {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text);
}
// Formatted as pnpm lint wants it, so the ledger's line links point at the lines that stay.
execFileSync(path.join(REPO, "node_modules/.bin/biome"), ["check", "--write", root], {
  cwd: REPO,
  stdio: "ignore",
});
console.log(
  `plans/${id} written (${Object.keys(files).length} files). Next: pnpm install; pnpm run docs --plan ${id}; pnpm figures --plan ${id}; ~/.claude/claude-core/bin/heavy pnpm assets --plan ${id}.`,
);
